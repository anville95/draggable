import { useEffect, useLayoutEffect, useRef, useState, type PropsWithChildren, type ReactNode, type RefObject } from "react";
import useThrottledValue from "../hooks/useThrottledValue";

type DraggableEventListener = (event: { itemPosition: { top: number, left: number }, mousePosition: { clientX: number, clientY: number } }) => unknown | void;
/**
 * A Component for wrapping the components to be dragged in the draggableContainer
 * @param initialTop - The initial x-coordinate of the left corner
 * @param initialLeft - The initial y-coordinate of the left corner
 * @param width - The width in pixels
 * @param height - The height in pixels
 * @param draggableContainerPosition - The position of the draggableContainer; for calculating absolute positions
 * @param onGrab? - The grab event listener
 * @param onDrag? - The drag event listener
 * @param onDrop? - The drop event listener
 * @param activeGridPosition - The position of the active grid during dragging and with snap type grid
 * @param draggableContainerPositionRef - A ref object containing the dimensions of the draggable container
 * @param isGrabbingRef - A ref object for passing the isGrabbing boolean to the container
 */
export default function Draggable({ initialTop, initialLeft, width, height, draggableContainerPosition, onGrab = f => f, onDrag = f => f, onDrop = f => f, activeGridPosition, draggableContainerDimensionsRef, isGrabbingRef, children }: PropsWithChildren<{ initialTop: number, initialLeft: number, width: string, height: string, draggableContainerPosition: { top: number, left: number }, onGrab?: DraggableEventListener, onDrag?: DraggableEventListener, onDrop?: DraggableEventListener, activeGridPosition: { top: number, left: number }, draggableContainerDimensionsRef: RefObject<{ width: number, height: number }>, isGrabbingRef: RefObject<boolean> }>): Promise<ReactNode> | ReactNode {
  const [isGrabbing, setGrabbing] = useState(false),
    [canGrab, setCanGrab] = useState(true),
    [position, setPosition] = useState({ top: initialTop, left: initialLeft }),
    positionRef = useRef(position),
    [absoluteGrabbingCursorPosition, setAbsoluteGrabbingCursorPosition] = useState({ clientX: initialLeft, clientY: initialLeft }),
    offSetRef = useRef({ horizontalOffset: 0, verticalOffset: 0 }),
    draggableRef = useRef<HTMLDivElement | null>(null),
    { currentValue: { clientX, clientY }, cancel: cancelGrabbingCursorPositionUpdate } = useThrottledValue<{ clientX: number, clientY: number }>(absoluteGrabbingCursorPosition, !isGrabbing, 5),
    cancelGrabbingCursorPositionUpdateRef = useRef(cancelGrabbingCursorPositionUpdate),
    draggableContainerPositionRef = useRef(draggableContainerPosition),
    absoluteGrabbingCursorPositionRef = useRef(absoluteGrabbingCursorPosition);
  positionRef.current = position;
  isGrabbingRef.current = isGrabbing;
  draggableContainerPositionRef.current = draggableContainerPosition;
  cancelGrabbingCursorPositionUpdateRef.current = cancelGrabbingCursorPositionUpdate;
  absoluteGrabbingCursorPositionRef.current = absoluteGrabbingCursorPosition;

  useLayoutEffect(() => {
    const onMouseDown = (event: MouseEvent) => {
      setGrabbing(true);
      offSetRef.current = {
        verticalOffset: positionRef.current.top - (event.clientY - draggableContainerPositionRef.current.top),
        horizontalOffset: positionRef.current.left - (event.clientX - draggableContainerPositionRef.current.left)
      }
      onGrab({
        itemPosition: positionRef.current,
        mousePosition: absoluteGrabbingCursorPositionRef.current
      });
    },
      onMouseMove = (event: MouseEvent) => {
        if (isGrabbingRef.current) {
          const { clientX, clientY } = event;
          setAbsoluteGrabbingCursorPosition({
            clientX: clientX - draggableContainerPositionRef.current.left,
            clientY: clientY - draggableContainerPositionRef.current.top
          });
        } else if (!canGrab) {
          setCanGrab(true);
        }
      },
      onMouseUpOrLeave = () => { cancelGrabbingCursorPositionUpdateRef.current(); setGrabbing(false); },
      onTouchStart = (event: TouchEvent) => {
        setGrabbing(true);
        offSetRef.current = {
          verticalOffset: positionRef.current.top - (event.touches[0].clientY - draggableContainerPositionRef.current.top),
          horizontalOffset: positionRef.current.left - (event.touches[0].clientX - draggableContainerPositionRef.current.left)
        }
        onGrab({
          itemPosition: positionRef.current,
          mousePosition: absoluteGrabbingCursorPositionRef.current
        });
      },
      onTouchMove = (event: TouchEvent) => {
        if (isGrabbingRef.current) {
          const { clientX, clientY } = event.touches[0];
          setAbsoluteGrabbingCursorPosition({
            clientX: clientX - draggableContainerPositionRef.current.left,
            clientY: clientY - draggableContainerPositionRef.current.top
          });
        } else if (!canGrab) {
          setCanGrab(true);
        }
      },
      onTouchEnd = () => { cancelGrabbingCursorPositionUpdateRef.current(); setGrabbing(false); }
    draggableRef.current?.addEventListener("mousedown", onMouseDown);
    draggableRef.current?.addEventListener("mousemove", onMouseMove);
    draggableRef.current?.addEventListener("mouseup", onMouseUpOrLeave);
    draggableRef.current?.addEventListener("mouseleave", onMouseUpOrLeave);
    draggableRef.current?.addEventListener("touchstart", onTouchStart);
    draggableRef.current?.addEventListener("touchmove", onTouchMove);
    draggableRef.current?.addEventListener("touchend", onTouchEnd);

    return () => {
      draggableRef.current?.removeEventListener("mousedown", onMouseDown);
      draggableRef.current?.removeEventListener("mousemove", onMouseMove);
      draggableRef.current?.removeEventListener("mouseup", onMouseUpOrLeave);
      draggableRef.current?.removeEventListener("mouseleave", onMouseUpOrLeave);
      draggableRef.current?.removeEventListener("touchstart", onTouchStart);
      draggableRef.current?.removeEventListener("touchmove", onTouchMove);
      draggableRef.current?.removeEventListener("touchend", onTouchEnd);
    }
  }, [])
  useEffect(() => {
    const newPosition = {
      top: clientY + offSetRef.current.verticalOffset,
      left: clientX + offSetRef.current.horizontalOffset
    }
    if (newPosition.left >= 0 && newPosition.top >= 0 && (draggableRef.current ? newPosition.left + draggableRef.current.offsetWidth : clientX) <= draggableContainerDimensionsRef.current.width && (draggableRef.current ? newPosition.top + draggableRef.current.offsetHeight : clientY) <= draggableContainerDimensionsRef.current.height) {
      setPosition(newPosition)
      onDrag({
        itemPosition: positionRef.current,
        mousePosition: absoluteGrabbingCursorPositionRef.current
      });
    } else {
      cancelGrabbingCursorPositionUpdateRef.current();
      setPosition(
        activeGridPosition.left !== -1 ?
          activeGridPosition :
          {
            top: newPosition.top < 0 ? 1 : draggableContainerDimensionsRef.current.height - ((draggableRef.current as HTMLDivElement).offsetHeight + 1),
            left: newPosition.left < 0 ? 1 : draggableContainerDimensionsRef.current.width - ((draggableRef.current as HTMLDivElement).offsetWidth + 1)
          });
      if (canGrab) {
        setCanGrab(false);
      }
      setGrabbing(false);
    }
  }, [clientX, clientY])

  useEffect(() => {
    if (!isGrabbing) {
      if (activeGridPosition.top !== -1) {
        setPosition(activeGridPosition);
      }
      onDrop({
        itemPosition: positionRef.current,
        mousePosition: absoluteGrabbingCursorPositionRef.current
      });
    }
  }, [isGrabbing, activeGridPosition])
  return (
    <div
      ref={draggableRef}
      style={{
        top: positionRef.current.top,
        left: positionRef.current.left,
        width,
        height,
        cursor: isGrabbing ? "grabbing" : "grab"
      }}
      className="anville-draggable">
      <div className="anville-draggable-child">
        {children}
      </div>
    </div>
  )
}
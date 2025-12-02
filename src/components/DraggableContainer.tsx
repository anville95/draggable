import { Fragment, useLayoutEffect, useRef, useState, type PropsWithoutRef, type ReactNode, type RefObject } from "react";
import Draggable from "./Draggable";
import DraggableContainerCell from "./DraggableContainerCell";
import useDraggableStyle from "../hooks/useDraggableStyle";

type DraggableEventListener = (event: { itemPosition: { top: number, left: number }, mousePosition: { clientX: number, clientY: number } }) => unknown | void;
type DraggableContainerProps = {
  itemsData:
  {
    Item: ReactNode,
    onGrab?: DraggableEventListener,
    onDrag?: DraggableEventListener,
    onDrop?: DraggableEventListener
  }[],
  reevaluateContainerBoundingRectRef?: RefObject<() => void>,
  draggableCellStyle?: {
    backgroundColor?: string,
    activeBackgroundColor?: string,
    border?: string,
    borderRadius?: string
  }
} &
  ({
    style: {
      width: number,
      height: number,
      backgroundColor?: string,
      borderRadius?: string | number,
      border?: string
    },
    columns?: number,
    gridSize?: {
      width: number,
      height: number
    },
    rows?: number,
    snapType?: "none" | "grid"
  } | {
    style?: {
      width?: number,
      height?: number,
      backgroundColor?: string,
      borderColor?: string,
      border?: string
    },
    columns: number,
    gridSize: {
      width: number,
      height: number
    },
    rows: number,
    snapType: "grid"
  });

/**
 * A component for containing the draggable items
 * @param itemsData - An array of type { Item: ReactNode, onGrab?: DraggableEventListener, onDrag?: DraggableEventListener, onDrop?: DraggableEventListener },
 * @param style? - A CSSProperties object for styling.
 * @param columns? - Integer specifying the number of columns in the container for snap type grid.
 * @param rows? - Integer specifying the number of rows in the container for snap type grid
 * @param grid? - A string literal type to specify snapping type for draggables; "grid"|"none".
 * @param reevaluateContainerBoundingRectRef? - A ref object for passing the function to call when layout shifts so that the absolute positions get recalculated
 * @param draggableCellStyle? - A style object for styling the cells when snap type is grid
*/
export default function DraggableContainer({ itemsData, style, columns, gridSize, rows, snapType, reevaluateContainerBoundingRectRef, draggableCellStyle }: PropsWithoutRef<DraggableContainerProps>): Promise<ReactNode> | ReactNode {
  const containerDataRef = useRef({
    width: style?.width ?? columns as number * (gridSize as { width: number }).width,
    height: style?.height ?? rows as number * (gridSize as { height: number }).height
  }),
    draggableContainerRef = useRef<HTMLDivElement | null>(null),
    cellsPositionsDataRef: RefObject<{ tops: number[], lefts: number[] }> = useRef({ tops: [], lefts: [] }),
    isGrabbingRef = useRef(false),
    [activeGridPosition, setActiveGridPosition] = useState<{ top: number, left: number }>({ top: -1, left: -1 }),
    [draggableContainerPosition, setDraggableContainerPosition] = useState({ top: 0, left: 0 }),
    [_, setUpdatedCellData] = useState(false),
    activeGridPositionRef = useRef(activeGridPosition),
    draggableContainerPositionRef = useRef(draggableContainerPosition);
  draggableContainerPositionRef.current = draggableContainerPosition;
  activeGridPositionRef.current = activeGridPosition;

  useDraggableStyle();
  useLayoutEffect(() => {
    if (reevaluateContainerBoundingRectRef) {
      reevaluateContainerBoundingRectRef.current = () => {
        if (draggableContainerRef.current) {
          const { top, left, width, height } = draggableContainerRef.current.getBoundingClientRect();
          containerDataRef.current = { width, height };
          setDraggableContainerPosition({ top, left });
        }
      }
    }
    if (draggableContainerRef.current) {
      const { top, left } = draggableContainerRef.current.getBoundingClientRect();
      if (top !== draggableContainerPosition.top || left !== draggableContainerPosition.left) {
        setDraggableContainerPosition({ top, left });
      }
    }

    if (snapType === "grid") {
      cellsPositionsDataRef.current = {
        tops: Array.from({ length: rows as number }).map((_, index) => index * (gridSize as { height: number }).height),
        lefts: Array.from({ length: columns as number }).map((_, index) => index * (gridSize as { width: number }).width)
      };
      setUpdatedCellData(true);
      draggableContainerRef.current?.addEventListener("mousemove", (event: MouseEvent) => {
        if (isGrabbingRef.current) {
          const { top, left } = {
            top: cellsPositionsDataRef.current.tops.find(t => ((t + (gridSize as { height: number }).height) >= (event.clientY - draggableContainerPositionRef.current.top))) as number,
            left: cellsPositionsDataRef.current.lefts.find(l => ((l + (gridSize as { width: number }).width) >= (event.clientX - draggableContainerPositionRef.current.left))) as number
          }
          setActiveGridPosition({ top, left });
        } else {
          if (activeGridPositionRef.current.top >= 0) {
            setActiveGridPosition({ top: -1, left: -1 });
          }
        }
      });
    }
  }, []);
  return (
    <div
      ref={draggableContainerRef}
      id="anville-draggable-container"
      style={{
        ...style,
        width: containerDataRef.current.width,
        height: containerDataRef.current.height
      }}>
      {
        snapType === "grid" && (
          <>
            {
              cellsPositionsDataRef.current.tops.map((top, row) => (
                <Fragment key={row}>
                  {
                    cellsPositionsDataRef.current.lefts.map((left, column) => (
                      <DraggableContainerCell
                        style={draggableCellStyle}
                        key={parseInt(`${row}${column}`)}
                        width={`${gridSize?.width}px`}
                        height={`${gridSize?.height}px`}
                        top={top}
                        left={left}
                        isActive={activeGridPosition.top === top && activeGridPosition.left === left} />
                    ))
                  }
                </Fragment>
              ))
            }
          </>
        )
      }
      {
        itemsData.map(({ Item, onGrab, onDrag, onDrop }, key) => (
          <Draggable
            draggableContainerPosition={draggableContainerPosition}
            draggableContainerDimensionsRef={containerDataRef}
            initialTop={0}
            initialLeft={0}
            width={gridSize?.width.toString() ?? "auto"}
            height={gridSize?.height.toString() ?? "auto"}
            onGrab={onGrab}
            onDrag={onDrag}
            onDrop={onDrop}
            activeGridPosition={activeGridPosition}
            key={key}
            isGrabbingRef={isGrabbingRef}>
            {Item}
          </Draggable>
        ))
      }
    </div>
  )
}
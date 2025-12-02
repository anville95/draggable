## draggable
A package exporting a container for draggable items.  
***To test, run `npm run dev`***  
The container does not accept children. Instead, the consumer passes an itemsData prop containing the draggable components. The consumer may style the components as they wish.  
The container may be invoked as follows:
```typescript
<DraggableContainer itemsData, style?, columns?, gridSize?, rows?, snapType?, reevaluateContainerBoundingRectRef?, draggableCellStyle? />
```

The props type for the container are defined as follows. Hence **itemsData array is mandatory**. It includes arrays of objects containing at least an Item property which is set to a ReactNode. The rest, which are optional, are the event listeners; onGrab, onDrag and onDrop which accept an event object having mousePosition and objectPosition properties. **Other mandatory but mutually exclusive props** are style and rows + columns. These provide two options for dimensioning the container.
1. If a consumer opts for styling the dimensions, the width and height properties of the style object must be set to numbers, hence in pixels. However, with this option, one may not snap the draggable items.
2. If the consumer opts for specifying the rows and columns in the container, they must also specify the gridSize. This is the recommended option if the consumer intends to snap the draggables to certain points within the container. The overall container dimensions will be evaluated internally in this case.  

Other optional props and object properties include styling properties for the style object, draggableCellStyle for styling the cells when the rows + columns + gridSize were set and snapType set to grid. The other **important optional prop** is reevaluateContainerBoundingRectRef. It is a ref object with template (() => void)|null that the consumer initially sets to null then passes to the container. This will receive a function for recalculation of positions and dimensions when the layout shifts. Hence if the consumer's implementation involves a layout shift at some point and the shift affects the container's position or dimensions, they should then set this and call it upon such shifts.
```typescript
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
```
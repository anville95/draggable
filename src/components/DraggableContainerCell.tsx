import type { PropsWithChildren, ReactNode, RefObject } from "react";

/**
 * A component for displaying the cells in the draggableContainer when snap type is grid
 * @param width - The width of the cell.
 * @param height - The height of the cell.
 * @param top - The y-coordinate of the top left corner.
 * @param top - The x-coordinate of the top left corner.
 * @param ref? - A ref object for accessing the cell.
 * @param isActive - A boolean argument for indicating whether the cell is active.
 * @param style? - A style object for the cell
*/
export default function DraggableContainerCell({ width, height, top, left, ref, isActive, style }: PropsWithChildren<{ width: string, height: string, top: number, left: number, ref?: RefObject<HTMLDivElement | null>, isActive: boolean, style?: { backgroundColor?: string, activeBackgroundColor?: string, border?: string, borderRadius?: string } }>): Promise<ReactNode> | ReactNode {
  return (
    <div
      ref={ref}
      style={
        {
          width,
          height,
          top,
          left,
          border: style?.border ?? "solid 1px #3ff",
          borderRadius: style?.borderRadius ?? "0.3rem",
          background: isActive ? (style?.activeBackgroundColor ?? "#3ff") : (style?.backgroundColor ?? "transparent")
        }}
      className="anville-draggable-container-cell">
    </div>
  )
}
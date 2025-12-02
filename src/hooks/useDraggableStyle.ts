import { useInsertionEffect } from "react";

const STYLE_BLOCKS = [
  `div#anville-draggable-container {
    position: relative;
    display: table;
    border-radius: 0.4rem;
    border: solid 1px black;
    background-color: #9ff;
  }`,
  `div.anville-draggable-container-cell {
    position: absolute;
    display: table;
  }`,
  `div.anville-draggable {
    position: absolute;
    display: table;
    border-radius: 0.3rem;
    user-select: none;
    z-index: 12;
  }`,
  `div.anville-draggable-child {
    display: table-cell;
    height: 100%;
    width: 100%;
    vertical-align: middle;
    margin: 0 auto;
    text-align: center;
  }`
];

/**
 * A hook for injection of the package's style.
*/
export default function useDraggableStyle() {
  useInsertionEffect(() => {
    let styleElement = document.getElementById("anville-draggable-style-element") as HTMLStyleElement;
    if (!styleElement) {
      styleElement = document.createElement("style");
      styleElement.setAttribute("id", "anville-draggable-style-element");
      document.head.appendChild(styleElement)
    }
    STYLE_BLOCKS.map(styleBlock => styleElement.sheet?.insertRule(styleBlock));
    return () => { document.head.removeChild(styleElement) };
  }, [])
}
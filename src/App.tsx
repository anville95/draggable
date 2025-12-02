import DraggableContainer from "./components/DraggableContainer"

function App() {
  return (
    <>
      <DraggableContainer itemsData={[{ Item: (<div>DragMe</div>) }]} style={{width: 300, height: 200}} />
    </>
  )
}

export default App

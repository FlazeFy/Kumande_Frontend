import * as React from "react"
import ComponentPageLayout from "../../organisms/page_layout"
import PostConsume from "./usecases/post_consume"

const AddConsume = () => {
  return (
    <ComponentPageLayout active="history" title="Add Consume" caption="Snap it, name it, save it. Pick a meal you had before and we fill in the rest.">
      <PostConsume/>
    </ComponentPageLayout>
  )
}

export default AddConsume

export const Head = () => <title>Add Consume Page</title>

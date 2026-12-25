import * as React from "react"
import ComponentPageLayout from "../../organisms/page_layout"
import GetMyTag from "./usecases/get_my_tag"

const TagPage = () => {
  return (
    <ComponentPageLayout active="tag" title="Tags" caption="Mark your consume and let us analyze it.">
      <div className="row g-3">
        <div className="col-lg-8">
          <GetMyTag ctx={"my_tag"}/>
        </div>
        <div className="col-lg-4">
          <div className="card-box is-blue text-center">
            <img className="img img-fluid mb-3" src="/icons/Tag.png" alt="" style={{maxWidth:"120px"}}/>
            <h3>One tag, many answers</h3>
            <p className="mb-0">Open the chart on any tag to see what it costs you, how many calories it holds, and when you last had it.</p>
          </div>
        </div>
      </div>
    </ComponentPageLayout>
  )
}

export default TagPage

export const Head = () => <title>Tag Page</title>

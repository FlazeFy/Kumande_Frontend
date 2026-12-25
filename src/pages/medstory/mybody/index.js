import * as React from "react"
import ComponentPageLayout from "../../../organisms/page_layout"
import ComponentMedstorySubNav from "../../../organisms/medstory_subnav"
import GetMyBodyInfo from "./usecases/get_my_body_info"

const MedstoryPage = () => {
  return (
    <ComponentPageLayout active="medstory" title="MedStory" caption="Your latest body data, and how your meals relate to it.">
      <ComponentMedstorySubNav active="mybody"/>
      <div className="page-panel">
        <GetMyBodyInfo ctx="my_body_info"/>
      </div>
    </ComponentPageLayout>
  )
}

export default MedstoryPage

export const Head = () => <title>Medstory Page</title>

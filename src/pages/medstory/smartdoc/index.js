import * as React from "react"
import ComponentPageLayout from "../../../organisms/page_layout"
import ComponentMedstorySubNav from "../../../organisms/medstory_subnav"
import GetSmartDoc from "./usecases/get_smart_doc"

const SmartDocPage = () => {
  return (
    <ComponentPageLayout active="medstory" title="MedStory" caption="Your meals, body, allergies, and haid together, and what to do next.">
      <ComponentMedstorySubNav active="smartdoc"/>
      <GetSmartDoc/>
    </ComponentPageLayout>
  )
}

export default SmartDocPage

export const Head = () => <title>SmartDoc Page</title>

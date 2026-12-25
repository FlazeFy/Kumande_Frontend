import * as React from "react"
import ComponentPageLayout from "../../../organisms/page_layout"
import ComponentMedstorySubNav from "../../../organisms/medstory_subnav"
import GetHaid from "./usecases/get_haid"

const HaidPage = () => {
  return (
    <ComponentPageLayout active="medstory" title="MedStory" caption="Follow your haid, know your phase, and eat for it.">
      <ComponentMedstorySubNav active="haid"/>
      <GetHaid ctx="haid"/>
    </ComponentPageLayout>
  )
}

export default HaidPage

export const Head = () => <title>Haid Monitoring Page</title>

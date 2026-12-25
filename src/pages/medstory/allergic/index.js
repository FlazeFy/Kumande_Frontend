import * as React from "react"
import ComponentPageLayout from "../../../organisms/page_layout"
import ComponentMedstorySubNav from "../../../organisms/medstory_subnav"
import GetAllergic from "./usecases/get_allergic"

const MedstoryPage = () => {
  return (
    <ComponentPageLayout active="medstory" title="MedStory" caption="Ingredients to watch. We check them against every meal you log.">
      <ComponentMedstorySubNav active="allergic"/>
      <div className="page-panel">
        <GetAllergic ctx="get_allergic"/>
      </div>
    </ComponentPageLayout>
  )
}

export default MedstoryPage

export const Head = () => <title>Medstory Page</title>

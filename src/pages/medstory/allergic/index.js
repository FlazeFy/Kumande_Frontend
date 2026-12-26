import * as React from "react"
import ComponentPageLayout from "../../../organisms/page_layout"
import ComponentMedstoryLayout from "../../../organisms/medstory_layout"
import GetAllergic from "./usecases/get_allergic"

const MedstoryPage = () => {
  // The findings of Ask SmartDoc are loaded again after a change
  const [version, setVersion] = React.useState(0)

  return (
    <ComponentPageLayout active="medstory" title="MedStory" caption="Ingredients to watch. We check them against every meal you log.">
      <ComponentMedstoryLayout active="allergic" version={version}>
        <div className="page-panel">
          <GetAllergic ctx="get_allergic" onchange={() => setVersion(prev => prev + 1)}/>
        </div>
      </ComponentMedstoryLayout>
    </ComponentPageLayout>
  )
}

export default MedstoryPage

export const Head = () => <title>Medstory Page</title>

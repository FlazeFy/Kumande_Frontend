import * as React from "react"
import ComponentPageLayout from "../../../organisms/page_layout"
import ComponentMedstoryLayout from "../../../organisms/medstory_layout"
import GetMyBodyInfo from "./usecases/get_my_body_info"
import GetIngredientCheck from "./usecases/get_ingredient_check"

const MedstoryPage = () => {
  // A new number changes the answer of every ingredient, and the findings of Ask SmartDoc
  const [version, setVersion] = React.useState(0)

  return (
    <ComponentPageLayout active="medstory" title="MedStory" caption="Your latest body data, and how your meals relate to it.">
      <ComponentMedstoryLayout active="mybody" version={version}>
        <div className="page-panel">
          <GetMyBodyInfo ctx="my_body_info" onchange={() => setVersion(prev => prev + 1)}>
            <GetIngredientCheck key={version}/>
          </GetMyBodyInfo>
        </div>
      </ComponentMedstoryLayout>
    </ComponentPageLayout>
  )
}

export default MedstoryPage

export const Head = () => <title>Medstory Page</title>

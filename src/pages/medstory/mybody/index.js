import * as React from "react"
import ComponentPageLayout from "../../../organisms/page_layout"
import ComponentMedstorySubNav from "../../../organisms/medstory_subnav"
import GetMyBodyInfo from "./usecases/get_my_body_info"
import GetIngredientCheck from "./usecases/get_ingredient_check"

const MedstoryPage = () => {
  // A new number changes the answer of every ingredient
  const [version, setVersion] = React.useState(0)

  return (
    <ComponentPageLayout active="medstory" title="MedStory" caption="Your latest body data, and how your meals relate to it.">
      <ComponentMedstorySubNav active="mybody"/>
      <div className="page-panel">
        <GetMyBodyInfo ctx="my_body_info" onchange={() => setVersion(prev => prev + 1)}>
          <GetIngredientCheck key={version}/>
        </GetMyBodyInfo>
      </div>
    </ComponentPageLayout>
  )
}

export default MedstoryPage

export const Head = () => <title>Medstory Page</title>

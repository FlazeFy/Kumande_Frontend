import * as React from "react"
import ComponentPageLayout from "../../../organisms/page_layout"
import GetSymptom from "./usecases/get_symptom"

const SymptomPage = () => {
  return (
    <ComponentPageLayout active="medstory" title="MedStory" caption="How you felt, and what may be behind it.">
      <GetSymptom/>
    </ComponentPageLayout>
  )
}

export default SymptomPage

export const Head = () => <title>Symptoms Page</title>

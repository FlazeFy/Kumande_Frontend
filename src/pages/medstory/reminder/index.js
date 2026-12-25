import * as React from "react"
import ComponentPageLayout from "../../../organisms/page_layout"
import ComponentMedstorySubNav from "../../../organisms/medstory_subnav"
import GetListReminder from "./usecases/get_list_reminder"

const MedstoryPage = () => {
  return (
    <ComponentPageLayout active="medstory" title="MedStory" caption="Tap a reminder to turn it on or off.">
      <ComponentMedstorySubNav active="reminder"/>
      <div className="page-panel">
        <GetListReminder ctx="get_list_reminder"/>
      </div>
    </ComponentPageLayout>
  )
}

export default MedstoryPage

export const Head = () => <title>Medstory Page</title>

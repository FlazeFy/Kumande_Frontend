import * as React from "react"
import ComponentPageLayout from "../../../organisms/page_layout"
import ComponentMedstoryLayout from "../../../organisms/medstory_layout"
import GetListReminder from "./usecases/get_list_reminder"

const MedstoryPage = () => {
  return (
    <ComponentPageLayout active="medstory" title="MedStory" caption="Tap a reminder to turn it on or off.">
      <ComponentMedstoryLayout active="reminder">
        <div className="page-panel">
          <GetListReminder ctx="get_list_reminder"/>
        </div>
      </ComponentMedstoryLayout>
    </ComponentPageLayout>
  )
}

export default MedstoryPage

export const Head = () => <title>Medstory Page</title>

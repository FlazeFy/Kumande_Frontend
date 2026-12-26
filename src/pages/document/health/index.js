import * as React from "react"
import ComponentPageLayout from "../../../organisms/page_layout"
import GetHealthReport from "./usecases/get_health_report"

const HealthReportPage = () => {
  return (
    <ComponentPageLayout active="medstory" title="Doctor Report" caption="Your numbers, symptoms, haid, allergies, and food on paper, for your next visit."
      action={<a className="btn btn-light" href="/medstory/smartdoc">Back</a>}>
      <GetHealthReport/>
    </ComponentPageLayout>
  )
}

export default HealthReportPage

export const Head = () => <title>Health Report</title>

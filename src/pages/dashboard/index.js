import * as React from "react"

// Font awesome icon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCalendar, faPlus } from "@fortawesome/free-solid-svg-icons"

import ComponentPageLayout from "../../organisms/page_layout"
import GetDashboard from "./usecases/get_dashboard"

const DashboardPage = () => {
  return (
    <ComponentPageLayout active="dashboard" title="Dashboard" caption="Your day at a glance, and what needs your attention." action={
      <>
        <a className="btn btn-light" href="/schedule"><FontAwesomeIcon icon={faCalendar}/> {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}</a>
        <a className="btn btn-primary" href="/add_consume"><FontAwesomeIcon icon={faPlus}/> Add consume</a>
      </>
    }>
      <GetDashboard/>
    </ComponentPageLayout>
  )
}

export default DashboardPage

export const Head = () => <title>Dashboard Page</title>

import * as React from "react"

// Font awesome icon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCalendar, faPlus } from "@fortawesome/free-solid-svg-icons"

import ComponentPageLayout from "../../organisms/page_layout"
import ComponentButtonContentImg from "../../molecules/button_content_img"
import GetAnalyticPaymentMonth from "./usecases/get_analytic_payment_month"
import GetBodySummary from "./usecases/get_body_summary"
import GetCurrentMonthBudget from "./usecases/get_current_month_budget"
import GetFullfilCalorie from "./usecases/get_fullfil_calorie"
import GetMealSchedule from "./usecases/get_meal_schedule"
import GetTodayWorkout from "./usecases/get_today_workout"
import GetWeeklyOverview from "./usecases/get_weekly_overview"

const DashboardPage = () => {
  return (
    <ComponentPageLayout active="dashboard" title="Dashboard" action={
      <>
        <a className="btn btn-light" href="/schedule"><FontAwesomeIcon icon={faCalendar}/> {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}</a>
        <a className="btn btn-primary" href="/add_consume"><FontAwesomeIcon icon={faPlus}/> Add consume</a>
      </>
    }>
      <div className="dash-grid">
        <div className="dash-left">
          <GetFullfilCalorie ctx="Today Calories"/>
          <GetBodySummary/>
          <ComponentButtonContentImg button_title="Statistic" icon_url='/icons/Statistics.png' url="stats" button_content="Consume, spending, health, and budget"/>
          <ComponentButtonContentImg button_title="Tag" icon_url='/icons/Tag.png' url="tag" button_content="Mark your consume and let us analyze it"/>
        </div>
        <div className="dash-main">
          <GetWeeklyOverview/>
          <GetAnalyticPaymentMonth ctx="Spending"/>
        </div>
        <div className="dash-right">
          <GetMealSchedule/>
          <GetTodayWorkout/>
          <GetCurrentMonthBudget ctx="current_month_budget"/>
        </div>
      </div>
    </ComponentPageLayout>
  )
}

export default DashboardPage

export const Head = () => <title>Dashboard Page</title>

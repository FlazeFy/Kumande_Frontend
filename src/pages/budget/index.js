import * as React from "react"
import ComponentPageLayout from "../../organisms/page_layout"
import GetBudgetDashboard from "./usecases/get_budget_dashboard"

const BudgetPage = () => {
  return (
    <ComponentPageLayout active="budget" title="Budget" caption="One limit per month. Open a month to see every payment in it.">
      <GetBudgetDashboard ctx="budget_dashboard"/>
    </ComponentPageLayout>
  )
}

export default BudgetPage

export const Head = () => <title>Budget Page</title>

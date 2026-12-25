import * as React from "react"
import { getTodayDate } from "../../modules/helpers/generator"
import { getLocal } from "../../modules/storages/local"
import ComponentPageLayout from "../../organisms/page_layout"
import GetMostConsumeFrom from "./usecases/get_most_consume_from"
import GetMostConsumeMainIng from "./usecases/get_most_consume_main_ing"
import GetMostConsumeProvide from "./usecases/get_most_consume_provide"
import GetMostConsumeType from "./usecases/get_most_consume_type"
import GetStatsType from "./usecases/get_stats_type"
import GetTotalBudget from "./usecases/get_total_budget"
import GetTotalDailyCal from "./usecases/get_total_daily_cal"
import GetTotalSpending from "./usecases/get_total_spending"

const StatsPage = () => {
    const selectedStatsType = getLocal("stats_type_sess")
    const yr =  getTodayDate('year')
    const mon =  getTodayDate('month_name')

    return (
        <ComponentPageLayout active="stats" title="Statistics" caption="Where your meals come from, and what they add up to." action={<GetStatsType/>}>
            {
                selectedStatsType === "consume" ?
                    <div className="row g-3">
                        <div className="col-xl-3 col-md-6">
                            <GetMostConsumeType ctx="most consume type"/>
                        </div>
                        <div className="col-xl-3 col-md-6">
                            <GetMostConsumeFrom ctx="most consume from"/>
                        </div>
                        <div className="col-xl-3 col-md-6">
                            <GetMostConsumeProvide ctx="most consume provide"/>
                        </div>
                        <div className="col-xl-3 col-md-6">
                            <GetMostConsumeMainIng ctx="most consume main ingredient"/>
                        </div>
                    </div>
                : selectedStatsType === "spending" ?
                    <div className="row g-3">
                        <div className="col-12">
                            <GetTotalSpending ctx={"total spending "+yr} filter_name="total_spending"/>
                        </div>
                    </div>
                : selectedStatsType === "health" ?
                    <div className="row g-3">
                        <div className="col-12">
                            <GetTotalDailyCal ctx={"total daily cal "+mon+" "+yr} filter_name="total_daily_cal"/>
                        </div>
                    </div>
                : selectedStatsType === "budget" ?
                    <div className="row g-3">
                        <div className="col-12">
                            <GetTotalBudget ctx={"all budget in "+yr} filter_name="total_budget"/>
                        </div>
                    </div>
                :
                    <></>
            }
        </ComponentPageLayout>
    )
}

export default StatsPage

export const Head = () => <title>Stats Page</title>

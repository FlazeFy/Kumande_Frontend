"use client"
import React from 'react'
import { getCalorie, getDayCalories, getDayMeals } from '../../../modules/dashboard/summary'
import useSmartDoc from '../../../modules/smartdoc/use_smart_doc'
import ComponentButtonContentImg from '../../../molecules/button_content_img'
import GetAnalyticPaymentMonth from './get_analytic_payment_month'
import GetBodySummary from './get_body_summary'
import GetCurrentMonthBudget from './get_current_month_budget'
import GetFullfilCalorie from './get_fullfil_calorie'
import GetHaidTile, { hasHaidTile } from './get_haid_tile'
import GetHealthAlert from './get_health_alert'
import GetLogStreak from './get_log_streak'
import GetMealSchedule from './get_meal_schedule'
import GetReminderNext from './get_reminder_next'
import GetTodayMeals from './get_today_meals'
import GetTodayWorkout from './get_today_workout'
import GetTopIngredient from './get_top_ingredient'
import GetWeeklyOverview from './get_weekly_overview'

export default function GetDashboard() {
    //Initial variable. The meals, body info, and haid are loaded once, for all cards that need them
    const doc = useSmartDoc()
    const { body, today, first_day, meals, sources } = doc
    const { status } = sources.meals
    const is_haid = hasHaidTile(body)

    return (
        <div className="dash-grid">
            <div className="dash-left">
                <div className="is-first"><GetFullfilCalorie ctx="Today Calories" meals={{ status, total: getCalorie(getDayMeals(meals, today)) }}/></div>
                <GetBodySummary/>
                <GetLogStreak doc={doc} is_wide={!is_haid}/>
                {is_haid && <GetHaidTile haid={body.haid}/>}
                <GetTopIngredient doc={doc}/>
                <ComponentButtonContentImg button_title="Statistic" icon_url='/icons/Statistics.png' url="stats" button_content="Consume, spending, health, and budget"/>
                <ComponentButtonContentImg button_title="Tag" icon_url='/icons/Tag.png' url="tag" button_content="Mark your consume and let us analyze it"/>
            </div>
            <div className="dash-main">
                <div className="is-second"><GetHealthAlert doc={doc}/></div>
                <GetWeeklyOverview meals={{ status, first_day, totals: getDayCalories(meals) }}/>
                <div className="is-third"><GetTodayMeals doc={doc}/></div>
                <GetAnalyticPaymentMonth ctx="Spending"/>
            </div>
            <div className="dash-right">
                <GetMealSchedule/>
                <GetTodayWorkout/>
                <GetReminderNext today={today}/>
                <GetCurrentMonthBudget ctx="current_month_budget"/>
            </div>
        </div>
    )
}

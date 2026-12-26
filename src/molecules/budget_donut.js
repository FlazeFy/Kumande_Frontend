import React from "react"
import ComponentDonut from "./donut"

// Same limits as the gauge of the dashboard
const getColor = (percentage) => percentage > 100 ? 'var(--dangerBG)' : percentage >= 75 ? 'var(--warningBG)' : 'var(--primaryColor)'

// How much of the limit of one month is used. Full and red when it is over the limit
export default function ComponentBudgetDonut({spent, limit}) {
    const percentage = limit > 0 ? Math.round(spent / limit * 100) : 0

    return (
        <ComponentDonut slices={[{ value: Math.min(100, percentage), color: getColor(spent > limit ? 101 : percentage) }]} total={100} label={`${percentage}% used`}>
            <b>{percentage > 999 ? '999+' : `${percentage}%`}</b>
            <small>used</small>
        </ComponentDonut>
    )
}

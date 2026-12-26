"use client"
import React from 'react'
import { numberToPrice } from '../../../../modules/helpers/converter'
import { getMealSlices, getSum } from '../../../../modules/helpers/meal_slices'
import ComponentDonut from '../../../../molecules/donut'

const showCalorie = (val) => `${Math.round(val).toLocaleString()} Cal`
const showPrice = (val) => `Rp. ${Math.round(val).toLocaleString()}`

export default function GetListStatistic({items, whole_avg_calorie, whole_avg_price}) {
    if(items.length === 0) return null

    const calories = items.map(dt => ({ name: dt.consume_name, value: Number(dt.calorie) || 0 })).filter(row => row.value > 0)
    // A meal without a payment has no price, so it doesn't pull the average down
    const prices = items.map(dt => ({ name: dt.consume_name, value: Number(dt.average_price) || 0 })).filter(row => row.value > 0)
    const avg_calorie = calories.length > 0 ? getSum(calories) / calories.length : 0
    const avg_price = prices.length > 0 ? getSum(prices) / prices.length : 0

    const getDonut = (title, rows, average, show, middle, empty) => (
        <section className='page-panel'>
            <h2 className='card-title'>{title}</h2>
            {
                rows.length > 0 ?
                    <>
                        <p className='card-caption'>Total <b>{show(getSum(rows))}</b>, average <b>{show(average)}</b></p>
                        <div className='donut-row'>
                            <ComponentDonut slices={getMealSlices(rows).map(slice => ({ ...slice, title: `${slice.name}, ${show(slice.value)}` }))} label={`${title}, total ${show(getSum(rows))}`}>
                                <b>{middle(getSum(rows))}</b>
                                <small>total</small>
                            </ComponentDonut>
                            <ul className='chart-legend'>
                                {
                                    getMealSlices(rows).map((slice, idx) => (
                                        <li key={idx}>
                                            <i style={{background: slice.color}}/>
                                            <span title={slice.name}>{slice.name}</span>
                                            <b>{show(slice.value)}</b>
                                        </li>
                                    ))
                                }
                            </ul>
                        </div>
                    </>
                :
                    <p className='mb-0 mt-3'>{empty}</p>
            }
        </section>
    )

    const getComparison = (title, own, whole, show, lower, higher) => {
        if(!(own > 0) || !(whole > 0)) return null

        const difference = own - whole
        const is_same = Math.abs(difference) / whole < 0.03
        const max = Math.max(own, whole)

        return (
            <div className='list-compare'>
                <h3>{title}</h3>
                <p>{is_same ? 'About the same as your usual meals' : <><b>{show(Math.abs(difference))} {difference < 0 ? lower : higher}</b> than your usual meals</>}</p>
                <dl>
                    <dt>List</dt>
                    <dd><i style={{width: `${own / max * 100}%`, background: 'var(--primaryColor)'}}/></dd>
                    <dd>{show(own)}</dd>
                    <dt>All</dt>
                    <dd><i style={{width: `${whole / max * 100}%`, background: 'var(--placeholderColor)'}}/></dd>
                    <dd>{show(whole)}</dd>
                </dl>
            </div>
        )
    }
    const compare_calorie = getComparison('Average Calorie', avg_calorie, whole_avg_calorie, showCalorie, 'lighter', 'heavier')
    const compare_price = getComparison('Average Price', avg_price, whole_avg_price, showPrice, 'cheaper', 'more expensive')

    return (
        <div className='list-statistic'>
            {getDonut('Statistic Calorie', calories, avg_calorie, showCalorie, val => val.toLocaleString(), 'No calorie in this list yet.')}
            {getDonut('Statistic Price', prices, avg_price, showPrice, val => numberToPrice(val), 'No price in this list yet.')}
            <section className='page-panel'>
                <h2 className='card-title'>Comparison to All Consume</h2>
                {compare_calorie}
                {compare_price}
                {!compare_calorie && !compare_price && <p className='mb-0 mt-3'>There is not enough data to compare yet.</p>}
            </section>
        </div>
    )
}

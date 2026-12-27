"use client"
import React, { useCallback, useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus } from '@fortawesome/free-solid-svg-icons'

import { getLocal } from '../../../modules/storages/local'
import { getTimezoneQuery } from '../../../modules/helpers/date'
import { numberToPrice } from '../../../modules/helpers/converter'
import ComponentBudgetDonut from '../../../molecules/budget_donut'
import ComponentLoading from '../../../atoms/loading'
import GetMonthlyPayment from './get_monthly_payment'
import PostBudget from './post_budget'

export default function GetBudgetDashboard({ctx}) {
    //Initial variable
    const [error, setError] = useState(false)
    const [items, setItems] = useState(null)
    const [totalAll, setTotalAll] = useState(0)
    // The month in the popup : { budget, page }
    const [opened, setOpened] = useState(null)
    const token = getLocal("token_key")

    const fetchBudget = useCallback(() => {
        setError(false)
        fetch(`${process.env.GATSBY_API_URL}/api/v1/budget/dashboard?${getTimezoneQuery()}`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json().then(result => {
            // No budget yet can be a 404. Every other failure must not look like an empty page
            if(!res.ok && res.status !== 404) throw new Error(`Budget answered ${res.status}`)
            setItems(result.data ?? [])
            setTotalAll(result.total_all ?? 0)
        }))
        .catch(() => setError(true))
    }, [token])

    useEffect(() => {
        fetchBudget()
    }, [fetchBudget])

    if(error){
        return <p className='smart-notice' role='alert'>We couldn't load your budgets. <button type='button' className='btn btn-link p-0 align-baseline' onClick={fetchBudget}>Try again</button></p>
    }
    if(!items){
        return <ComponentLoading type="budgets"/>
    }

    const uncovered = totalAll - items.reduce((sum, dt) => sum + dt.payment_history.total_price, 0)

    return (
        <>
            <div className='budget-grid'>
                <button type='button' className='budget-box is-add' data-bs-toggle="modal" data-bs-target="#addBudgetModal">
                    <span className='budget-add-icon'><FontAwesomeIcon icon={faPlus}/></span>
                    <span className='budget-info'>
                        <span className='card-title'>Add Budget</span>
                        <span>Set a limit for a month and see how much is left.</span>
                    </span>
                </button>
                {
                    items.map(dt => {
                        const { total_price, total_item, average_payment } = dt.payment_history
                        const remain = dt.budget_total - total_price

                        return (
                            <button type='button' key={dt.id} className='budget-box budget-plan-section' data-bs-toggle="modal" data-bs-target="#paymentMonthlyModal"
                                title={`See history payment in ${dt.month} ${dt.year}`} onClick={() => setOpened({ budget: dt, page: 1 })}>
                                <ComponentBudgetDonut spent={total_price} limit={dt.budget_total}/>
                                <span className='budget-info'>
                                    <span className='budget-head'>
                                        <span className='card-title budget-plan-title'>{dt.month} {dt.year}</span>
                                        {remain < 0 && <span className='level-chip is-danger'>Overload!</span>}
                                    </span>
                                    <span className='card-value'>Rp. {numberToPrice(Math.abs(remain))} <small>{remain < 0 ? 'over' : 'left'}</small></span>
                                    <span><span className='spending-text'>Rp. {numberToPrice(total_price)}</span> of <span className='budget-text'>Rp. {numberToPrice(dt.budget_total)}</span></span>
                                    <span>{total_item === 0 ? 'No payment yet' : `${total_item} payment${total_item > 1 ? 's' : ''}, average Rp. ${numberToPrice(average_payment)}`}</span>
                                </span>
                            </button>
                        )
                    })
                }
            </div>
            {
                uncovered > 0 ?
                    <p className='budget-note'>About <b>Rp. {numberToPrice(uncovered)}</b> of your spending is in months without a budget.</p>
                : items.length > 0 &&
                    <p className='budget-note'><b>Congrats!</b> All payments are in a month with a budget.</p>
            }
            <GetMonthlyPayment opened={opened} onpage={page => setOpened({ ...opened, page })} onchange={fetchBudget}/>
            <PostBudget ctx={ctx} items={items} onchange={fetchBudget}/>
        </>
    )
}

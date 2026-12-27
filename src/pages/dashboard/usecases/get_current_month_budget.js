"use client"
import React from 'react'
import { getLocal } from '../../../modules/storages/local'
import { useState, useEffect } from "react"
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMoneyBill } from '@fortawesome/free-solid-svg-icons'
import ComponentHalfGauge from '../../../molecules/half_gauge'
import { getCleanTitleFromCtx, getListData, numberToPrice } from '../../../modules/helpers/converter'
import { getTimezoneQuery } from '../../../modules/helpers/date'
import ComponentAlertBox from '../../../molecules/alert_box'
import ComponentLoading from '../../../atoms/loading'

export default function GetCurrentMonthBudget({ctx}) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [items, setItems] = useState(null)
    const token = getLocal("token_key")
    
    useEffect(() => {
        const now = new Date()
        const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Des']

        fetch(`${process.env.GATSBY_API_URL}/api/v1/budget/dashboard?${getTimezoneQuery()}`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                year: now.getFullYear(),
                month: months[now.getMonth()]
            })
        })
        .then(res => res.json())
            .then(
            (result) => {
                setIsLoaded(true)
                setItems(getListData(result.data))
            },
            (error) => {
                if(getLocal(ctx + "_sess") !== null){
                    setIsLoaded(true)
                    setItems(JSON.parse(getLocal(ctx + "_sess")))
                } else {
                    setIsLoaded(true)
                    setError(error)
                }
            }
        )
    },[ctx,token])

    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context={getCleanTitleFromCtx(ctx)}/>
    } else if (!isLoaded) {
        return (
            <ComponentLoading type="gauge"/>
        )
    } else {
        const item = items && items.length > 0 ? items[0] : null

        if(!item){
            return (
                <section className="card-box text-center">
                    <img className="img img-fluid mb-2" src="/icons/BudgetData.png" alt="" style={{width:"96px"}}/>
                    <h2 className="card-title">No budget this month</h2>
                    <p>Set a limit and we will show how much of it is left.</p>
                    <a className="btn btn-primary" href="/budget">Set a budget</a>
                </section>
            )
        }

        const { total_price, total_item, average_payment } = item.payment_history
        const percentage = item.budget_total > 0 ? total_price / item.budget_total * 100 : 0
        const remain = item.budget_total - total_price

        return (
            <a className="card-box budget-plan-section d-block" href="/budget">
                <div className="d-flex align-items-center" style={{gap:"var(--spaceMD)"}}>
                    <span className="card-icon"><FontAwesomeIcon icon={faMoneyBill}/></span>
                    <div>
                        <h2 className="card-title budget-plan-title">Budget in {item.month} {item.year}</h2>
                        <p className="card-caption">
                            {total_item === 0 ? 'No payment yet' : <><b>{total_item}</b> payments, <b>Rp. {numberToPrice(average_payment)}</b> on average</>}
                        </p>
                    </div>
                </div>
                <ComponentHalfGauge percentage={percentage} title={remain < 0 ? 'Overload!' : `Rp. ${numberToPrice(remain)}`} caption={remain < 0 ? `Rp. ${numberToPrice(-remain)} over the limit` : 'left to spend'}/>
                <div className="stat-strip">
                    <div>
                        <p className="card-caption">Budget</p>
                        <p className="card-value budget-text">Rp. {numberToPrice(item.budget_total)}</p>
                    </div>
                    <div>
                        <p className="card-caption">Spending</p>
                        <p className="card-value spending-text">Rp. {numberToPrice(total_price)}</p>
                    </div>
                </div>
            </a>
        )
    }
}

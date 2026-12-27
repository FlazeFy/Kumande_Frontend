"use client"
import React, { useEffect, useRef, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBowlRice, faPrint, faXmark } from '@fortawesome/free-solid-svg-icons'

import { getLocal } from '../../../modules/storages/local'
import { getTimezoneQuery } from '../../../modules/helpers/date'
import { convertDatetime, getListData } from '../../../modules/helpers/converter'
import { type_icon } from '../../../organisms/container_consume'
import ComponentBudgetDonut from '../../../molecules/budget_donut'
import ComponentLoading from '../../../atoms/loading'
import ComponentTextMessageImageNoData from '../../../molecules/text_message_image_no_data'
import DeleteBudget from './delete_bugdet'

const showPrice = (val) => `Rp. ${Math.round(Number(val) || 0).toLocaleString()}`

// opened : { budget, page }, a new object each time a month or a page is pressed
export default function GetMonthlyPayment({opened, onpage, onchange}) {
    //Initial variable
    const [status, setStatus] = useState('loading')
    const [items, setItems] = useState([])
    const [maxPage, setMaxPage] = useState(1)
    const [attempt, setAttempt] = useState(0)
    const closeRef = useRef(null)
    const token = getLocal("token_key")
    const budget = opened?.budget

    useEffect(() => {
        if(!opened) return
        // The answer of a month that is no longer open must not replace this one
        let is_active = true
        setStatus('loading')

        fetch(`${process.env.GATSBY_API_URL}/api/v1/payment/detail/month/${opened.budget.month}/year/${opened.budget.year}?page=${opened.page}&${getTimezoneQuery()}`, {
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json().then(result => {
            if(!res.ok && res.status !== 404) throw new Error(`Payment answered ${res.status}`)
            if(!is_active) return
            setItems(res.ok ? getListData(result.data) ?? [] : [])
            setMaxPage(result.data?.last_page ?? 1)
            setStatus('ready')
        }))
        .catch(() => is_active && setStatus('error'))

        return () => {
            is_active = false
        }
    }, [opened, attempt, token])

    const handleDeleted = () => {
        closeRef.current?.click()
        onchange()
    }

    const getBody = () => {
        if(status === 'loading') return <ComponentLoading type="rows"/>
        if(status === 'error'){
            return <p className='smart-notice' role='alert'>We couldn't load these payments. <button type='button' className='btn btn-link p-0 align-baseline' onClick={() => setAttempt(attempt + 1)}>Try again</button></p>
        }
        if(items.length === 0) return <ComponentTextMessageImageNoData image_url='/icons/BudgetData.png' body="No Payment found for this month and year"/>

        return (
            <>
                <ul className='payment-list'>
                    {
                        items.map((dt, idx) => (
                            <li key={`payment_${opened.page}_${idx}`} className='payment-detail'>
                                <span className='card-icon'><FontAwesomeIcon icon={type_icon[dt.consume_type] ?? faBowlRice} title={dt.consume_type}/></span>
                                <div>
                                    {/* Newer APIs send the slug, then the payment can be changed on the page of its consume */}
                                    <b>{dt.slug_name ? <a href={`/consume/${dt.slug_name}`}>{dt.consume_name}</a> : dt.consume_name}</b>
                                    <p className='card-caption'>{convertDatetime(dt.created_at, 'calendar')}</p>
                                </div>
                                <span className='level-chip'>{dt.payment_method}</span>
                                <b className='payment-price'>{showPrice(dt.payment_price)}</b>
                            </li>
                        ))
                    }
                </ul>
                {
                    maxPage > 1 &&
                        <nav className='payment-pages' aria-label='Payment pages'>
                            {
                                Array.from({ length: maxPage }, (_, i) => (
                                    <button type='button' key={`page_${i}`} onClick={() => onpage(i + 1)} aria-current={opened.page === i + 1 ? 'page' : undefined} className={opened.page === i + 1 ? 'btn btn-page active' : 'btn btn-page'}>{i + 1}</button>
                                ))
                            }
                        </nav>
                }
            </>
        )
    }

    const getSummary = () => {
        const { total_price, total_item, average_payment } = budget.payment_history
        const remain = budget.budget_total - total_price

        return (
            <section className='payment-summary'>
                <ComponentBudgetDonut spent={total_price} limit={budget.budget_total}/>
                <div>
                    <p className='card-value'>{showPrice(Math.abs(remain))} <small>{remain < 0 ? 'over' : 'left'}</small> {remain < 0 && <span className='level-chip is-danger'>Overload!</span>}</p>
                    <dl>
                        <div>
                            <dt>Spent</dt>
                            <dd>{showPrice(total_price)}</dd>
                        </div>
                        <div>
                            <dt>Limit</dt>
                            <dd>{showPrice(budget.budget_total)}</dd>
                        </div>
                        <div>
                            <dt>Payments</dt>
                            <dd>{total_item}</dd>
                        </div>
                        <div>
                            <dt>Average</dt>
                            <dd>{showPrice(average_payment)}</dd>
                        </div>
                    </dl>
                </div>
            </section>
        )
    }

    return (
        <div className="modal fade" id="paymentMonthlyModal" tabIndex="-1" aria-labelledby="paymentMonthlyLabel" aria-hidden="true">
            <div className="modal-dialog modal-lg modal-dialog-scrollable">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title" id="paymentMonthlyLabel">Payment in {budget?.month} {budget?.year}</h5>
                        <button type="button" className="btn_close_modal" data-bs-dismiss="modal" aria-label="Close" ref={closeRef}><FontAwesomeIcon icon={faXmark}/></button>
                    </div>
                    <div className="modal-body p-4">
                        {budget && getSummary()}
                        {budget && getBody()}
                    </div>
                    <div className="modal-footer payment-footer">
                        <DeleteBudget id={budget?.id} fetchData={handleDeleted}/>
                        {
                            status === 'ready' && items.length > 0 && 
                                <a className="btn btn-primary" href={`/document/payment/${budget.month}_${budget.year}`}><FontAwesomeIcon icon={faPrint}/> Preview Doc</a>
                        }
                    </div>
                </div>
            </div>
        </div>
    )
}

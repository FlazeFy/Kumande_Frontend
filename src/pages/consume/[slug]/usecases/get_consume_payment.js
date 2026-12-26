"use client"
import React from 'react'
import { convertDatetime } from '../../../../modules/helpers/converter'
import ManagePayment from './manage_payment'

export default function GetConsumePayment({items, onchange}) {
    return (
        <section className='page-panel'>
            <h2 className='card-title'>Payment</h2>
            {
                items.length > 0 ?
                    <ul className='consume-rows'>
                        {
                            items.map(dt => (
                                <li key={dt.id_payment}>
                                    <div>
                                        <b>{dt.payment_price > 0 ? `Rp. ${Number(dt.payment_price).toLocaleString()}` : 'Free'}</b>
                                        <p className='card-caption' title={dt.updated_at ? `Updated ${convertDatetime(dt.updated_at, 'calendar')}` : undefined}>{dt.payment_method}, {convertDatetime(dt.created_at, 'calendar')}</p>
                                    </div>
                                    <ManagePayment dt={dt} onchange={onchange}/>
                                </li>
                            ))
                        }
                    </ul>
                :
                    <p className='consume-empty'>No payment for this consume.</p>
            }
        </section>
    )
}

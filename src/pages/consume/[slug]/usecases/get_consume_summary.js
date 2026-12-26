"use client"
import React from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBowlRice, faHeart } from "@fortawesome/free-solid-svg-icons"
import { convertDatetime, getConsumeTimeCategory, parseUTCDatetime } from '../../../../modules/helpers/converter'
import { type_icon } from '../../../../organisms/container_consume'

const getUnique = (rows, key) => [...new Set(rows.map(dt => dt[key]).filter(Boolean))].join(', ')

export default function GetConsumeSummary({item, consume_at}) {
    //Initial variable
    const details = item.consume_detail
    const payments = item.payment ?? []
    const tags = item.consume_tag ?? []
    const date = parseUTCDatetime(consume_at)
    const calorie = details.reduce((sum, dt) => sum + (Number(dt.calorie) || 0), 0)
    const price = payments.reduce((sum, dt) => sum + (Number(dt.payment_price) || 0), 0)

    const stats = [
        { title: 'Calorie', value: `${calorie.toLocaleString()} Cal`, holder: 'consume-calorie-holder' },
        { title: payments.length > 1 ? `Price of ${payments.length} payments` : 'Price', value: payments.length === 0 ? 'No payment' : price > 0 ? `Rp. ${price.toLocaleString()}` : 'Free', holder: 'consume-payment-holder' },
        { title: 'Main ingredient', value: getUnique(details, 'main_ing') || '-', holder: 'consume-main-ing-holder' },
        { title: 'Place', value: getUnique(details, 'provide') || '-', holder: 'consume-provide-holder' }
    ]

    return (
        <section className='page-panel consume-summary'>
            <div className='consume-when'>
                <span className='card-icon'><FontAwesomeIcon icon={type_icon[item.consume_type] ?? faBowlRice}/></span>
                <div>
                    <h2 className='card-title'>{getConsumeTimeCategory(date)}, {convertDatetime(consume_at, 'calendar').slice(-5)}</h2>
                    <p className='card-caption'>{date.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </div>
                {item.is_favorite === 1 && <span className='level-chip is-danger'><FontAwesomeIcon icon={faHeart}/> Favorite</span>}
            </div>
            <dl className='consume-stats'>
                {
                    stats.map(dt => (
                        <div key={dt.holder}>
                            <dt>{dt.title}</dt>
                            <dd className={dt.holder}>{dt.value}</dd>
                        </div>
                    ))
                }
            </dl>
            <p className='consume-comment-holder'>{item.consume_comment || 'No comment on this one.'}</p>
            {
                details.length > 1 &&
                    <div>
                        <h3>What's in it</h3>
                        <ul className='consume-rows'>
                            {
                                details.map((dt, idx) => (
                                    <li key={idx}>
                                        <div>
                                            <b>{dt.main_ing ?? 'Unknown ingredient'}</b>
                                            <p className='card-caption'>{dt.provide}</p>
                                        </div>
                                        <b>{(dt.calorie ?? 0).toLocaleString()} Cal</b>
                                    </li>
                                ))
                            }
                        </ul>
                    </div>
            }
            <div className='consume-foot'>
                <div className='list-tags'>
                    {tags.length > 0 ? tags.map(tag => <span className='level-chip' key={tag.slug_name}>#{tag.tag_name}</span>) : <span>No tag yet</span>}
                </div>
                <p className='card-caption'>Created {convertDatetime(item.created_at, 'calendar')}{item.updated_at && `, updated ${convertDatetime(item.updated_at, 'calendar')}`}</p>
            </div>
        </section>
    )
}

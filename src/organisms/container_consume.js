"use client"
import React from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBowlRice, faCake, faCalendar, faEdit, faHeart, faLocationDot, faMugSaucer } from "@fortawesome/free-solid-svg-icons"
import { convertDatetime, ucFirstChar } from '../modules/helpers/converter'
import ManagePayment from '../pages/consume/[slug]/usecases/manage_payment'
import ComponentTextMessageNoData from '../atoms/text_message_no_data'
import ComponentContainerMaps from '../molecules/container_maps'
import ComponentButton from '../atoms/button'
import ComponentTextMessageImageNoData from '../molecules/text_message_image_no_data'
import ComponentAlertBox from '../molecules/alert_box'

const type_icon = {
    Food: faBowlRice,
    Drink: faMugSaucer,
    Snack: faCake
}

const getPrice = (items) => items['is_payment'] == null ? 'Free' : `Rp. ${(items['payment_price'] ?? 0).toLocaleString()}`

export default function ComponentContainerConsume({items, type, func, fetchConsume}) {
    // Initial Variable. Some API answers unwrap the detail from its array
    const detail = [].concat(items['consume_detail'])[0]
    const is_have_location = typeof detail['provide_lat'] !== "undefined"
    const maps_url = `https://www.google.com/maps/place/${detail['provide_lat']},${detail['provide_long']}`

    const favorite = items['is_favorite'] === 1 && <FontAwesomeIcon icon={faHeart} color="var(--dangerBG)" title='Favorite'/>
    const type_badge = <span className='card-icon'><FontAwesomeIcon icon={type_icon[items['consume_type']] ?? faBowlRice}/></span>
    const chips = (
        <>
            <span className='consume-provide-holder'><ComponentButton button_type="provide" button_name={detail['provide']}/></span>
            <span className='consume-calorie-holder'><ComponentButton button_type="calorie" button_name={detail['calorie']}/></span>
            <span className='consume-main-ing-holder'><ComponentButton button_type="main_ing" button_name={detail['main_ing']}/></span>
        </>
    )
    const tags = items['consume_tag'] && items['consume_tag'].map((tag, idx) => {
        return <ComponentButton key={`tag_button_${idx}`} button_type="tag" button_name={tag['tag_name']}/>
    })
    const allergic = items['allergic'] && 
        <ComponentAlertBox message={`You have allergic from this ingredient based on the consume name : ${items['allergic'].map(obj => ucFirstChar(obj.allergic_context)).join(', ')}`} type='allergic'/>

    if(type === 'mini'){
        return (
            <button className='consume-box is-mini' onClick={func}>
                {type_badge}
                <span>
                    <b>{items.consume_name} {favorite}</b>
                    <span className='consume-chips'>{chips}</span>
                </span>
            </button>
        )
    } else if(type !== 'detail'){
        return (
            <article className='consume-box is-row'>
                {type_badge}
                <div className='consume-body'>
                    <h3 className='consume-name-holder'><a className='stretched-link' href={`/consume/${items.slug_name}`}>{items.consume_name}</a> {favorite}</h3>
                    {items['consume_comment'] && <p className='consume-comment-holder'>{items['consume_comment']}</p>}
                    {allergic}
                    <div className='consume-chips'>
                        {chips}
                        {tags}
                    </div>
                </div>
                <div className='consume-side'>
                    <p className='card-value consume-payment-holder'>{getPrice(items)}</p>
                    <p className='consume-from-holder'>{items['consume_from']}</p>
                    <p className='consume-created-at-holder'><FontAwesomeIcon icon={faCalendar}/> {convertDatetime(items['created_at'], 'calendar')}</p>
                    {
                        is_have_location &&
                            <a className='btn btn-light consume-maps' href={maps_url}><FontAwesomeIcon icon={faLocationDot}/> See On Maps</a>
                    }
                </div>
            </article>
        )
    }

    const dates = [
        { title: 'Created At', value: items['created_at'] },
        { title: 'Updated At', value: items['updated_at'] },
        { title: 'Deleted At', value: items['deleted_at'] }
    ]

    const getProps = (item) => (
        <>
            {convertDatetime(item.created_at, 'calendar')}
            {item.updated_at && <><br/>Updated {convertDatetime(item.updated_at, 'calendar')}</>}
        </>
    )

    return (
        <section className='container p-3'>
            {allergic}
            <div className={is_have_location ? 'consume-detail is-with-map' : 'consume-detail'}>
                <div>
                    <h2 className='card-title consume-name-holder'>About {favorite}</h2>
                    <p className='consume-comment-holder'>{items['consume_comment'] ?? 'No comment on this one.'}</p>
                    <h2 className='card-title'>Detail</h2>
                    <div className='consume-chips'>
                        {chips}
                        <span className='btn btn-primary rounded-pill px-3 py-1 consume-from-holder'>{items['consume_from']}</span>
                    </div>
                    <h2 className='card-title'>Tags</h2>
                    <div className='consume-chips'>
                        {tags && tags.length > 0 ? tags : <ComponentTextMessageNoData is_with_image={false} message="No Tag found"/>}
                    </div>
                    {
                        is_have_location &&
                            <a className='btn btn-success mt-4' href={maps_url}><FontAwesomeIcon icon={faLocationDot}/> See On Maps</a>
                    }
                </div>
                {
                    is_have_location &&
                        <div className='consume-map'>
                            <ComponentContainerMaps 
                                location_lat={detail['provide_lat']} 
                                location_lang={detail['provide_long']} 
                                location_name={detail['provide']}/>
                        </div>
                }
            </div>
            <div className='row g-4 mt-2'>
                <div className='col-lg-6'>
                    <h2 className='card-title mb-3'>Payment</h2>
                    {
                        items['payment'] && items['payment'].length > 0 ?
                            <div className='table-scroll'>
                                <table className='table text-nowrap'>
                                    <thead>
                                        <tr>
                                            <th>Method</th>
                                            <th>Amount</th>
                                            <th>Created</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {
                                            items['payment'].map((item, idx) => {
                                                return (
                                                    <tr key={`tbody_payment_${idx}`}>
                                                        <td>{item.payment_method}</td>
                                                        <td>Rp. {(item.payment_price ?? 0).toLocaleString()},00</td>
                                                        <td>{getProps(item)}</td>
                                                        <td>
                                                            <ManagePayment dt={item} fetchConsume={fetchConsume}/>
                                                        </td>
                                                    </tr>
                                                )
                                            })
                                        }
                                    </tbody>
                                </table>
                            </div>
                        :
                            <ComponentTextMessageImageNoData image_url={'/icons/BudgetData.png'} body="No Payment found for this Consume"/>                         
                    }
                </div>
                <div className='col-lg-6'>
                    <h2 className='card-title mb-3'>Schedule</h2>
                    {
                        items['schedule'] && items['schedule'].length > 0 ?
                            <div className='table-scroll'>
                                <table className='table text-nowrap'>
                                    <thead>
                                        <tr>
                                            <th>Day</th>
                                            <th>Category</th>
                                            <th>Time</th>
                                            <th>Created</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {
                                            items['schedule'].map((item, idx) => {
                                                const time = [].concat(item.schedule_time)[0]

                                                return (
                                                    <tr key={`tbody_schedule_${idx}`}>
                                                        <td>{time.day}</td>
                                                        <td>{time.category}</td>
                                                        <td>{time.time}</td>
                                                        <td>{getProps(item)}</td>
                                                        <td><button className='btn btn-warning' aria-label='Edit schedule'><FontAwesomeIcon icon={faEdit}/></button></td>
                                                    </tr>
                                                )
                                            })
                                        }
                                    </tbody>
                                </table>
                            </div>
                        :
                            <ComponentTextMessageImageNoData image_url={'/icons/Calendar.png'} body="No Schedule found for this Consume"/>
                    }
                </div>
            </div>
            <div className="stat-strip mt-4">
                {
                    dates.map(dt => (
                        <div key={dt.title}>
                            <p className='card-caption'>{dt.title}</p>
                            <b>{convertDatetime(dt.value, 'calendar')}</b>
                        </div>
                    ))
                }
            </div>
        </section>
    )
}

"use client"
import React from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCalendarCheck } from '@fortawesome/free-solid-svg-icons'
import { getStreak } from '../../../modules/dashboard/summary'
import { getDayLabel } from '../../../modules/helpers/date'
import ComponentLoading from '../../../atoms/loading'

export default function GetLogStreak({doc, is_wide}) {
    //Initial variable
    const { today, sources } = doc
    const { status, refresh } = sources.meals
    const { current, best, is_today, strip } = getStreak(doc.meals, today)

    if(status === 'loading') return <ComponentLoading type='tile'/>

    return (
        <section className={`card-box ${is_wide ? 'is-wide' : ''}`} id='log-streak'>
            <span className='card-icon'><FontAwesomeIcon icon={faCalendarCheck}/></span>
            <h2 className='card-title'>Days in a row</h2>
            {
                status === 'error' ? <p className='card-caption'>We couldn't load your meals. <button type='button' className='btn btn-link p-0 align-baseline' onClick={refresh}>Try again</button></p> :
                    <>
                        <p className='card-caption'>{current === 0 ? 'Add a meal to start' : !is_today ? 'Add a meal today to keep it' : current === best ? 'Your best so far' : `Your best is ${best}`}</p>
                        <p className='card-value'>{current} <small>{current === 1 ? 'day' : 'days'}</small></p>
                        <ul className='streak-strip' aria-label='The last 7 days'>
                            {strip.map(({ day, is_filled }) => <li key={day} className={is_filled ? 'is-filled' : ''} title={getDayLabel(day)}><span aria-hidden='true'>{getDayLabel(day, { weekday: 'narrow' })}</span><span className='visually-hidden'>{getDayLabel(day)}, {is_filled ? 'has a meal' : 'no meal'}</span></li>)}
                        </ul>
                    </>
            }
        </section>
    )
}

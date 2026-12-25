"use client"
import React, { useState } from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons'
import haidPhaseTokens from '../../../../design_token/variable/haid_phase'
import { getDayPhase, phase_order, toDate, toDay } from '../../../../modules/helpers/haid'

const week_days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function GetHaidCalendar({summary, modal, onadd, onedit}) {
    //Initial variable
    const [month, setMonth] = useState(toDate(summary.today).slice(0, 7))
    const [year_number, month_number] = month.split('-').map(Number)
    const first = toDay(`${month}-01`)
    const total = new Date(year_number, month_number, 0).getDate()
    const empty = (new Date(year_number, month_number - 1, 1).getDay() + 6) % 7

    const moveMonth = (step) => {
        const target = new Date(Date.UTC(year_number, month_number - 1 + step, 1))
        setMonth(target.toISOString().slice(0, 7))
    }

    return (
        <section className='card-box'>
            <div className='week-head'>
                <button className='topbar-round' onClick={() => moveMonth(-1)} aria-label='Previous month'><FontAwesomeIcon icon={faChevronLeft}/></button>
                <h2 aria-live='polite'>{new Date(year_number, month_number - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>
                <button className='topbar-round' onClick={() => moveMonth(1)} aria-label='Next month'><FontAwesomeIcon icon={faChevronRight}/></button>
            </div>
            <div className='haid-calendar' id='haid-calendar-holder'>
                {week_days.map(dt => <span className='haid-weekday' key={dt}>{dt}</span>)}
                {
                    Array.from({ length: total }, (_, idx) => {
                        const day = first + idx
                        const date = toDate(day)
                        const phase = getDayPhase(summary, day)
                        const is_haid = phase && phase.name === 'haid' && phase.cycle.item
                        const label = `${new Date(`${date}T00:00`).toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}${phase ? `, ${haidPhaseTokens[phase.name].name}${phase.is_estimated ? ', estimated' : ''}` : ''}`
                        const props = {
                            className: `haid-day${phase ? ` is-${phase.name}` : ''}${phase && phase.is_estimated ? ' is-estimated' : ''}${day === summary.today ? ' is-today' : ''}`,
                            style: idx === 0 ? { gridColumnStart: empty + 1 } : undefined,
                            title: label
                        }

                        return day > summary.today ?
                            <span key={date} {...props}>{idx + 1}</span>
                        :
                            <button key={date} {...props} {...modal} aria-label={`${label}. ${is_haid ? 'Edit this haid' : 'Add a haid that started here'}`}
                                onClick={() => is_haid ? onedit(phase.cycle.item) : onadd(date)}>{idx + 1}</button>
                    })
                }
            </div>
            <div className='phase-legend'>
                {phase_order.map(name => <span key={name} className={`is-${name}`}><i></i>{haidPhaseTokens[name].name}</span>)}
                <span className='is-estimated'><i></i>Lighter is estimated</span>
            </div>
            <p className='card-caption'>Tap a past day to add a haid that started then, or tap a haid to edit it.</p>
        </section>
    )
}

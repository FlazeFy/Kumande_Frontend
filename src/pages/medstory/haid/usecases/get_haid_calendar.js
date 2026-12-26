"use client"
import React, { useEffect, useMemo, useState } from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons'
import haidPhaseTokens from '../../../../design_token/variable/haid_phase'
import { getDayPhase, phase_order, toDate, toDay } from '../../../../modules/helpers/haid'
import { getLocalDay } from '../../../../modules/helpers/date'
import { getReadings } from '../../../../modules/body/metric'
import { fetchData } from '../../../../modules/body/fetch_data'
import { getLocal } from '../../../../modules/storages/local'
import ComponentPhaseChip from '../../../../atoms/phase_chip'

const week_days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export default function GetHaidCalendar({summary, gender, modal, onadd, onedit}) {
    //Initial variable
    const token = getLocal('token_key')
    const [tests, setTests] = useState([])
    const [month, setMonth] = useState(toDate(summary.today).slice(0, 7))
    const [year_number, month_number] = month.split('-').map(Number)
    const first = toDay(`${month}-01`)
    const total = new Date(year_number, month_number, 0).getDate()
    const empty = (new Date(year_number, month_number - 1, 1).getDay() + 6) % 7

    useEffect(() => {
        // The calendar works without the body tests, so a failure only leaves them out
        fetchData('/user/my_body_history', token)
            .then(result => setTests(result?.body_info ?? []))
            .catch(() => {})
    }, [token])

    // Every day with a body test. There can be more than one test on a day
    const test_days = useMemo(() => {
        const days = new Map()
        tests.forEach(dt => {
            const day = getLocalDay(dt.test_date ?? dt.created_at)
            const readings = Object.values(getReadings({ ...dt, gender }))
            if(day !== null && readings.length > 0) days.set(day, [...(days.get(day) ?? []), ...readings])
        })
        return days
    }, [tests, gender])
    const month_tests = [...test_days].filter(([day]) => day >= first && day < first + total).sort((a, b) => a[0] - b[0])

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
                        const label = `${new Date(`${date}T00:00`).toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}${phase ? `, ${haidPhaseTokens[phase.name].name}${phase.is_estimated ? ', estimated' : ''}` : ''}${test_days.has(day) ? ', body test' : ''}`
                        const dot = test_days.has(day) && <i className='haid-test-dot'></i>
                        const props = {
                            className: `haid-day${phase ? ` is-${phase.name}` : ''}${phase && phase.is_estimated ? ' is-estimated' : ''}${day === summary.today ? ' is-today' : ''}`,
                            style: idx === 0 ? { gridColumnStart: empty + 1 } : undefined,
                            title: label
                        }

                        return day > summary.today ?
                            <span key={date} {...props}>{idx + 1}{dot}</span>
                        :
                            <button key={date} {...props} {...modal} aria-label={`${label}. ${is_haid ? 'Edit this haid' : 'Add a haid that started here'}`}
                                onClick={() => is_haid ? onedit(phase.cycle.item) : onadd(date)}>{idx + 1}{dot}</button>
                    })
                }
            </div>
            <div className='phase-legend'>
                {phase_order.map(name => <span key={name} className={`is-${name}`}><i></i>{haidPhaseTokens[name].name}</span>)}
                <span className='is-estimated'><i></i>Lighter is estimated</span>
                {test_days.size > 0 && <span className='is-test'><i></i>Body test</span>}
            </div>
            <p className='card-caption'>Tap a past day to add a haid that started then, or tap a haid to edit it.</p>
            {
                month_tests.length > 0 &&
                    <div className='haid-test' id='haid-test-holder'>
                        <h3>Body tests this month</h3>
                        <ul>
                            {
                                month_tests.map(([day, readings]) => {
                                    const phase = getDayPhase(summary, day)

                                    return (
                                        <li key={day}>
                                            <p><b>{new Date(`${toDate(day)}T00:00`).toLocaleDateString('en-US', { day: 'numeric', month: 'long' })}</b> {phase && <ComponentPhaseChip phase={phase}/>}</p>
                                            <p>{readings.map(({ metric, text, status }) => `${metric.name} ${text}, ${status}`).join('. ')}</p>
                                        </li>
                                    )
                                })
                            }
                        </ul>
                    </div>
            }
        </section>
    )
}

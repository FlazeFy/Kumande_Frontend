"use client"
import React, { useEffect, useState } from 'react'
import { fetchData, fetchRows } from '../../../modules/body/fetch_data'
import { numberToPrice } from '../../../modules/helpers/converter'
import { parseUTCDatetime, getTimezoneQuery } from '../../../modules/helpers/date'
import { getLocal } from '../../../modules/storages/local'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons'
import GetCalendarType from './get_calendar_type'

const day_names = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const max_level = 4

// Both give [{ context : day of the month, total }]
const fetchTotals = (path) => (month, token) => fetchData(`${path}/month/${month.getMonth() + 1}/year/${month.getFullYear()}?${getTimezoneQuery()}`, token)
const fetchMeals = async (month, token) => {
    const next = new Date(month.getFullYear(), month.getMonth() + 1, 1)
    const query = new URLSearchParams({ from: month.toISOString(), to: new Date(next - 1000).toISOString() })
    const rows = await fetchRows(`/consume/range?${query}`, token)
    return rows.map(dt => ({ context: parseUTCDatetime(dt.consume_at).getDate(), total: 1 }))
}

const types = {
    daily_total_calorie: {
        title: 'Daily Total Calorie', request: fetchTotals('/consume/total/day/cal'),
        format: (val) => `${val.toLocaleString('en-US')} Cal`, short: (val) => val.toLocaleString('en-US')
    },
    daily_total_spending: {
        title: 'Daily Total Spending', request: fetchTotals('/payment/total'),
        format: (val) => `Rp. ${val.toLocaleString('en-US')}`, short: numberToPrice
    },
    daily_all_consume: {
        title: 'Daily All Consume', request: fetchMeals,
        format: (val) => `${val.toLocaleString('en-US')} ${val === 1 ? 'meal' : 'meals'}`, short: (val) => `${val}`
    }
}

export default function GetDailyCalendar({ctx, onchange}) {
    //Initial variable
    const token = getLocal("token_key")
    const today = new Date()
    const type = types[ctx] ?? types.daily_total_calorie
    const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
    // status is loading, error, or ready
    const [data, setData] = useState({ status: 'loading', totals: {} })
    const [attempt, setAttempt] = useState(0)

    useEffect(() => {
        // An old month can answer after a new one
        let is_active = true
        setData({ status: 'loading', totals: {} })
        type.request(month, token)
            .then(rows => {
                const totals = {}
                ;(rows ?? []).forEach(({ context, total }) => { totals[Number(context)] = (totals[Number(context)] ?? 0) + (Number(total) || 0) })
                if(is_active) setData({ status: 'ready', totals })
            })
            .catch(() => is_active && setData({ status: 'error', totals: {} }))

        return () => { is_active = false }
    }, [type, month, token, attempt])

    const { status, totals } = data
    const total_day = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
    const is_this_month = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth()
    const month_name = month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    const filled = Object.entries(totals).map(([day, total]) => ({ day: Number(day), total })).filter(dt => dt.total > 0)
    const highest = filled.reduce((max, dt) => dt.total > (max?.total ?? 0) ? dt : max, null)
    const sum = filled.reduce((res, dt) => res + dt.total, 0)

    const getDate = (day, options) => new Date(month.getFullYear(), month.getMonth(), day).toLocaleDateString('en-US', { day: 'numeric', month: 'short', ...options })
    const moveMonth = (step) => setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1))

    const getDay = (day) => {
        const total = totals[day] ?? 0
        const is_today = is_this_month && day === today.getDate()

        return (
            <li key={day} className={is_today ? 'is-today' : ''} data-level={total > 0 ? Math.ceil(total / highest.total * max_level) : 0} style={day === 1 ? { gridColumnStart: month.getDay() + 1 } : undefined}
                title={total > 0 ? type.format(total) : undefined}>
                <span aria-hidden='true'>{day}</span>
                {total > 0 && <b aria-hidden='true'>{type.short(total)}</b>}
                <span className='visually-hidden'>{getDate(day, { weekday: 'long' })}{is_today && ', today'} : {status !== 'ready' ? 'not loaded' : total > 0 ? type.format(total) : 'nothing'}</span>
            </li>
        )
    }

    const getStat = (name, value) => (
        <div>
            <p className='card-caption'>{name}</p>
            <p className='card-value'>{value}</p>
        </div>
    )

    return (
        <section className='page-panel calendar-panel'>
            <div className='card-head'>
                <h2 className='card-title'>{type.title}</h2>
                <GetCalendarType selected={types[ctx] ? ctx : 'daily_total_calorie'} onchange={onchange}/>
            </div>
            <div className='week-head'>
                <button type='button' className='topbar-round' aria-label='Previous month' onClick={() => moveMonth(-1)}><FontAwesomeIcon icon={faChevronLeft}/></button>
                <h3 aria-live='polite'>{month_name}</h3>
                <button type='button' className='topbar-round' aria-label='Next month' disabled={is_this_month} onClick={() => moveMonth(1)}><FontAwesomeIcon icon={faChevronRight}/></button>
            </div>
            <div className='calendar-week' aria-hidden='true'>{day_names.map(name => <span key={name}>{name}</span>)}</div>
            <ol className={status === 'loading' ? 'calendar-days is-loading' : 'calendar-days'} aria-label={`${type.title} in ${month_name}`} aria-busy={status === 'loading'}>
                {Array.from({ length: total_day }, (_, idx) => getDay(idx + 1))}
            </ol>
            {
                status === 'error' ?
                    <p className='smart-notice' role='alert'>We couldn't load this month. <button type='button' className='btn btn-link p-0 align-baseline' onClick={() => setAttempt(attempt + 1)}>Try again</button></p>
                : 
                    <div className='stat-strip'>
                        {getStat('Total', filled.length > 0 ? type.format(sum) : '-')}
                        {getStat('Average / day', filled.length > 0 ? type.format(Math.round(sum / filled.length)) : '-')}
                        {getStat(highest ? `Highest, ${getDate(highest.day)}` : 'Highest', highest ? type.format(highest.total) : '-')}
                    </div>
            }
        </section>
    )
}

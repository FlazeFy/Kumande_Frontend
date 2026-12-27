"use client"
import React, { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronLeft, faChevronRight, faFire, faWallet } from '@fortawesome/free-solid-svg-icons'

// Modules
import { getLocal } from '../../../modules/storages/local'
import { getListData } from '../../../modules/helpers/converter'
import { getLocalDay, getTimezoneQuery } from '../../../modules/helpers/date'
import ComponentAlertBox from '../../../molecules/alert_box'

const day_names = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

const types = {
    calorie: {
        label: 'Calories',
        icon: faFire,
        getUrl: (month, year) => `${process.env.GATSBY_API_URL}/api/v1/consume/total/day/cal/month/${month}/year/${year}?${getTimezoneQuery()}`,
        format: (val) => `${val.toLocaleString('en-US')} Cal`
    },
    spending: {
        label: 'Spending',
        icon: faWallet,
        getUrl: (month, year) => `${process.env.GATSBY_API_URL}/api/v1/payment/total/month/${month}/year/${year}?${getTimezoneQuery()}`,
        format: (val) => `Rp. ${val.toLocaleString('en-US')}`
    }
}

const addDays = (date, total) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + total)
// The day as a whole number, like in haid.js
const getDay = (date) => getLocalDay(date.toISOString())
const getMonthKey = (date) => `${date.getMonth() + 1}_${date.getFullYear()}`
const getDateLabel = (date) => date.toLocaleDateString('en-US', { day: 'numeric', month: 'short' })

// meals : { status, totals, first_day }, the calories of each local day. Older weeks, and the spending, come from the API
export default function GetWeeklyOverview({meals}) {
    //Initial variable
    const [error, setError] = useState(null)
    const [months, setMonths] = useState({})
    const [type, setType] = useState('calorie')
    const [weekOffset, setWeekOffset] = useState(0)
    const [selectedDay, setSelectedDay] = useState(new Date().getDay())
    const token = getLocal("token_key")

    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const start = addDays(today, weekOffset * 7 - today.getDay())
    // The API answers per month, and two weeks can touch up to three of them
    const is_loaded = type === 'calorie' && meals.status !== 'error' && getDay(addDays(start, -7)) >= meals.first_day
    const needed = is_loaded ? '' : [...new Set([-7, -1, 0, 6].map(dt => getMonthKey(addDays(start, dt))))].join(',')

    useEffect(() => {
        let is_active = true

        needed.split(',').filter(Boolean).forEach(key => {
            const [month, year] = key.split('_')

            fetch(types[type].getUrl(month, year), {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(res => res.json())
            .then(result => {
                if(is_active){
                    setError(null)
                    setMonths(prev => ({ ...prev, [`${type}_${key}`]: getListData(result.data) ?? [] }))
                }
            })
            .catch(err => is_active && setError(err))
        })

        return () => {
            is_active = false
        }
    }, [type, needed, token])

    const isReady = is_loaded ? meals.status === 'ready' : needed.split(',').every(key => `${type}_${key}` in months)
    const getTotal = (date) => {
        if(is_loaded) return meals.totals[getDay(date)] ?? 0
        const found = (months[`${type}_${getMonthKey(date)}`] ?? []).find(dt => parseInt(dt.context) === date.getDate())
        return found ? parseInt(found.total) : 0
    }

    const { format, label } = types[type]
    const days = day_names.map((name, idx) => {
        const date = addDays(start, idx)
        return {
            name,
            date,
            is_future: date > today,
            current: getTotal(date),
            previous: getTotal(addDays(date, -7))
        }
    })
    const max = Math.max(1, ...days.flatMap(dt => [dt.current, dt.previous]))

    // Compare only the days that already happened, or an unfinished week always looks low
    const passed = days.filter(dt => !dt.is_future)
    const total = passed.reduce((sum, dt) => sum + dt.current, 0)
    const total_previous = passed.reduce((sum, dt) => sum + dt.previous, 0)
    const change = total_previous > 0 ? Math.round((total - total_previous) / total_previous * 100) : null
    const selected = days[selectedDay]
    const current_label = weekOffset === 0 ? 'This week' : 'Selected week'
    const previous_label = weekOffset === 0 ? 'Last week' : 'Week before'

    if (error && !isReady) {
        return <ComponentAlertBox message={error.message} type='danger' context="Weekly Overview"/>
    }

    return (
        <section className={isReady ? "card-box is-blue week-card" : "card-box is-blue week-card is-loading"} aria-busy={!isReady} aria-label="Weekly overview">
            <div className="week-head">
                <button className="topbar-round" onClick={() => setWeekOffset(weekOffset - 1)} aria-label="Previous week"><FontAwesomeIcon icon={faChevronLeft}/></button>
                <h2>{getDateLabel(start)} - {getDateLabel(addDays(start, 6))}</h2>
                <button className="topbar-round" onClick={() => setWeekOffset(weekOffset + 1)} disabled={weekOffset === 0} aria-label="Next week"><FontAwesomeIcon icon={faChevronRight}/></button>
            </div>

            <div className="week-type" role="group" aria-label="Select data">
                {
                    Object.keys(types).map(key => (
                        <button key={key} aria-pressed={type === key} onClick={() => setType(key)}>
                            <FontAwesomeIcon icon={types[key].icon}/> {types[key].label}
                        </button>
                    ))
                }
            </div>

            <div className="week-stat">
                <div>
                    <p className="card-caption">{weekOffset === 0 ? 'So far this week' : 'Total this week'}</p>
                    <p className="card-value">{isReady ? format(total) : <i className="bone is-value" style={{width: 110, height: 22}}/>}</p>
                </div>
                <div>
                    <p className="card-caption">{weekOffset === 0 ? 'vs same days last week' : 'vs the week before'}</p>
                    <p className="card-value">{!isReady ? <i className="bone is-value" style={{width: 60, height: 22}}/> : change !== null ? `${change > 0 ? '+' : ''}${change}%` : '-'}</p>
                </div>
            </div>

            <div className="week-chart">
                {
                    days.map((dt, idx) => (
                        <button key={dt.name} className={idx === selectedDay ? "week-day is-selected" : "week-day"} aria-pressed={idx === selectedDay}
                            onClick={() => setSelectedDay(idx)} onMouseEnter={() => setSelectedDay(idx)} onFocus={() => setSelectedDay(idx)}
                            aria-label={`${dt.name} ${getDateLabel(dt.date)}, ${dt.is_future ? 'not yet' : format(dt.current)}, ${previous_label.toLowerCase()} ${format(dt.previous)}`}>
                            <span className="week-bars">
                                <span className="week-bar is-previous" style={{height: `${isReady ? dt.previous / max * 100 : 30 + idx * 17 % 45}%`}}/>
                                <span className="week-bar" style={{height: `${isReady ? dt.current / max * 100 : 35 + idx * 29 % 50}%`}}/>
                            </span>
                            <span className="week-label">{dt.name}</span>
                        </button>
                    ))
                }
            </div>

            <div className="week-legend">
                <span><i/> {current_label} <b>{!isReady ? <i className="bone is-value" style={{width: 54, height: 12}}/> : selected.is_future ? 'Not yet' : format(selected.current)}</b></span>
                <span><i className="is-previous"/> {previous_label} <b>{isReady ? format(selected.previous) : <i className="bone is-value" style={{width: 54, height: 12}}/>}</b></span>
                <span className="week-legend-day">{label} on {selected.name}, {getDateLabel(selected.date)}</span>
            </div>
        </section>
    )
}

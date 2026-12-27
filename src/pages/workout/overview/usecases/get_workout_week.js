"use client"
import React, { useState } from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons'
import { getDayLabel } from '../../../../modules/helpers/date'
import { useMeals } from '../../../../modules/workout/use_workout'
import { getWeek, getWeekDay, getWeekStart } from '../../../../modules/workout/week'
import ComponentLoading from '../../../../atoms/loading'

const format = (val) => `${val.toLocaleString('en-US')} kcal`

export default function GetWorkoutWeek({data, max_weeks}) {
    //Initial variable
    const { today, sources, weight, workouts } = data
    const meals = useMeals((max_weeks + 1) * 7)
    const [offset, setOffset] = useState(0)
    const [selected, setSelected] = useState(getWeekDay(today))
    const { status, refresh } = sources.workouts
    const start = getWeekStart(today) - offset * 7
    const week = getWeek({ workouts, meals: meals.rows, start })
    const max = Math.max(1, ...week.days.flatMap(dt => [dt.burned, dt.eaten]))
    const minutes = week.days.reduce((sum, dt) => sum + dt.workouts.reduce((total, item) => total + item.total.minutes, 0), 0)
    const day = week.days[selected]

    if(status === 'loading' || meals.status === 'loading' || sources.weight.status === 'loading') return <ComponentLoading type='line'/>
    // The other card says it, with the button to try again
    if(status === 'error') return (
        <section className='card-box is-blue' id='workout-week'>
            <h2 className='card-title'>This week</h2>
            <p className='mb-0 mt-2'>We couldn't load your workouts. <button type='button' className='btn btn-link p-0 align-baseline' onClick={refresh}>Try again</button></p>
        </section>
    )

    // Every reason why a number is not complete
    const notes = [
        !weight && (sources.weight.status === 'error' ? "We couldn't load your weight, so the calories you burned are not counted." : <>Add your weight in <a href='/medstory/mybody'>My Body</a> to see the calories you burn.</>),
        weight && week.is_partial && 'Exercises without a time are not counted. Add the total minutes to the workout to include them.',
        meals.status === 'error' && "We couldn't load your meals, so the calories you ate are missing."
    ].filter(Boolean)
    const getBurned = (dt) => dt.workouts.length > 0 && dt.workouts.every(item => item.total.calorie === null) ? 'Not counted' : format(dt.burned)

    return (
        <section className='card-box is-blue week-card' id='workout-week' aria-label='Week overview'>
            <div className='week-head'>
                <button type='button' className='topbar-round' onClick={() => setOffset(offset + 1)} disabled={offset === max_weeks} aria-label='Previous week'><FontAwesomeIcon icon={faChevronLeft}/></button>
                <h2>{getDayLabel(start)} - {getDayLabel(start + 6)}</h2>
                <button type='button' className='topbar-round' onClick={() => setOffset(offset - 1)} disabled={offset === 0} aria-label='Next week'><FontAwesomeIcon icon={faChevronRight}/></button>
            </div>
            <div className='week-stat is-3'>
                <div>
                    <p className='card-caption'>Active days</p>
                    <p className='card-value'>{week.active} <small>of 7</small></p>
                </div>
                <div>
                    <p className='card-caption'>Minutes</p>
                    <p className='card-value'>{minutes.toLocaleString('en-US')}</p>
                </div>
                <div>
                    <p className='card-caption'>Burned</p>
                    <p className='card-value'>{week.burned === null ? '-' : <>{week.burned.toLocaleString('en-US')} <small>kcal</small></>}</p>
                </div>
            </div>
            <div className='week-chart'>
                {
                    week.days.map((dt, idx) => (
                        <button type='button' key={dt.name} className={idx === selected ? 'week-day is-selected' : 'week-day'} aria-pressed={idx === selected}
                            onClick={() => setSelected(idx)} onMouseEnter={() => setSelected(idx)} onFocus={() => setSelected(idx)}
                            aria-label={`${dt.name} ${getDayLabel(dt.day)}, ${dt.day > today ? 'not yet' : `burned ${getBurned(dt)}, ate ${format(dt.eaten)}`}`}>
                            <span className='week-bars'>
                                <span className='week-bar is-previous' style={{ height: `${dt.eaten / max * 100}%` }}/>
                                <span className='week-bar' style={{ height: `${dt.burned / max * 100}%` }}/>
                            </span>
                            <span className='week-label'>{dt.name}</span>
                        </button>
                    ))
                }
            </div>
            <div className='week-legend'>
                <span><i/> Burned <b>{day.day > today ? 'Not yet' : getBurned(day)}</b></span>
                <span><i className='is-previous'/> Ate <b>{meals.status === 'error' ? 'Unknown' : day.day > today ? 'Not yet' : format(day.eaten)}</b></span>
                <span className='week-legend-day'>{day.name}, {getDayLabel(day.day)}</span>
            </div>
            {notes.map((dt, idx) => <p key={idx} className='card-caption mt-2'>{dt}</p>)}
            <p className='card-caption mt-2'>What you burn is an estimate. Don't use it to decide how much you may eat.</p>
        </section>
    )
}

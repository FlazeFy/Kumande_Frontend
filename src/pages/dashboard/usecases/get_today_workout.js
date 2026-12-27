"use client"
import React from 'react'
import useWorkout from '../../../modules/workout/use_workout'
import { getWorkoutName } from '../../../modules/workout/week'
import ComponentLoading from '../../../atoms/loading'

export default function GetTodayWorkout() {
    //Initial variable. A plan can be done on every day of this week
    const { today, sources, workouts, plan_week } = useWorkout(8)
    const statuses = [sources.workouts.status, sources.plans.status]
    const plans = plan_week.find(dt => dt.day === today)?.plans ?? []
    // What was done today without a plan
    const others = workouts.filter(dt => dt.day === today && !plans.some(item => item.workout === dt))

    if(statuses.includes('loading')) return <ComponentLoading type='lines'/>

    const refresh = () => [sources.workouts, sources.plans].filter(dt => dt.status === 'error').forEach(dt => dt.refresh())
    const getContent = () => {
        if(statuses.includes('error')) return <p className='mb-0'>We couldn't load your workouts. <button type='button' className='btn btn-link p-0 align-baseline' onClick={refresh}>Try again</button></p>
        if(plans.length + others.length === 0) return <p className='mb-0'>Nothing planned for today. <a href='/workout/overview'>See an idea</a></p>
        return (
            <ul className='today-workout'>
                {plans.map(dt => <li key={dt.item.id}><b>{getWorkoutName(dt)}</b><span className={dt.status === 'done' ? 'level-chip is-good' : 'level-chip'}>{dt.status === 'done' ? 'Done' : dt.item.time?.slice(0, 5) ?? 'Planned'}</span></li>)}
                {others.map(dt => <li key={dt.item.id}><b>{getWorkoutName(dt)}</b><span className='level-chip is-good'>Done</span></li>)}
            </ul>
        )
    }

    return (
        <section className='card-box' id='today-workout'>
            <div className='card-head'>
                <h2 className='card-title'>Today's workout</h2>
                <a className='btn btn-light' href='/workout/plan'>Weekly plan</a>
            </div>
            {getContent()}
        </section>
    )
}

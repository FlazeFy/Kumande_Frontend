"use client"
import React, { useState } from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus } from '@fortawesome/free-solid-svg-icons'
import { getDayLabel } from '../../../../modules/helpers/date'
import useWorkout from '../../../../modules/workout/use_workout'
import ComponentLoading from '../../../../atoms/loading'
import ComponentWorkoutCard from '../../../../molecules/workout_card'
import ComponentWorkoutModal, { useWorkoutForm, workout_modal } from '../../../../organisms/manage_workout'
import ComponentWorkoutSubNav from '../../../../organisms/workout_subnav'

const history_days = 200
const page_size = 12

export default function GetWorkoutLog() {
    //Initial variable
    const { sources, weight, workouts } = useWorkout(history_days)
    const { selected, openForm } = useWorkoutForm()
    const [limit, setLimit] = useState(page_size)
    const { status, refresh } = sources.workouts

    // The newest month first, like the workouts
    const months = new Map()
    workouts.slice(0, limit).forEach(dt => {
        const name = getDayLabel(dt.day, { month: 'long', year: 'numeric' })
        months.set(name, [...(months.get(name) ?? []), dt])
    })

    const getContent = () => {
        if(status === 'loading') return <ComponentLoading type='picks'/>
        if(status === 'error') return <p className='mb-0'>We couldn't load your workouts. <button type='button' className='btn btn-link p-0 align-baseline' onClick={refresh}>Try again</button></p>
        if(workouts.length === 0) return <p className='mb-0'>No workout in the last {history_days} days. Press <b>Log a workout</b> to add one. You can type it, or paste the notes from your phone.</p>

        return (
            <>
                {
                    [...months].map(([name, list]) => (
                        <div className='workout-month' key={name}>
                            <h3>{name}</h3>
                            <ul className='haid-history symptom-list'>
                                {list.map(dt => <li key={dt.item.id}><ComponentWorkoutCard workout={dt} {...workout_modal} onClick={() => openForm(dt.item)}/></li>)}
                            </ul>
                        </div>
                    ))
                }
                {workouts.length > limit && <button type='button' className='btn btn-link p-0 mt-3' onClick={() => setLimit(prev => prev + page_size)}>Show more, {workouts.length - limit} left</button>}
            </>
        )
    }

    return (
        <>
            <ComponentWorkoutSubNav active='log'/>
            <section className='card-box' id='workout-log'>
                <div className='smart-head'>
                    <div>
                        <h2 className='card-title'>Your workouts</h2>
                        <p className='card-caption'>The last {history_days} days, the newest first. Tap one to change it.</p>
                    </div>
                    <button type='button' className='btn btn-primary' {...workout_modal} onClick={() => openForm()}><FontAwesomeIcon icon={faPlus}/> Log a workout</button>
                </div>
                {getContent()}
            </section>
            <ComponentWorkoutModal selected={selected} weight={weight} onchange={refresh}/>
        </>
    )
}

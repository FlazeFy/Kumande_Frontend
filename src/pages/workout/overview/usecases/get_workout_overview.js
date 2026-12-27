"use client"
import React from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus } from '@fortawesome/free-solid-svg-icons'
import useWorkout from '../../../../modules/workout/use_workout'
import { getWeek, getWeekStart } from '../../../../modules/workout/week'
import ComponentLoading from '../../../../atoms/loading'
import ComponentWorkoutCard from '../../../../molecules/workout_card'
import ComponentWorkoutModal, { useWorkoutForm, workout_modal } from '../../../../organisms/manage_workout'
import ComponentWorkoutSubNav from '../../../../organisms/workout_subnav'
import GetWorkoutGoal from './get_workout_goal'
import GetWorkoutIdea from './get_workout_idea'
import GetWorkoutWeek from './get_workout_week'

const max_weeks = 4
const max_shown = 3

export default function GetWorkoutOverview() {
    //Initial variable. This week and the ones before it
    const data = useWorkout((max_weeks + 1) * 7)
    const { selected, openForm } = useWorkoutForm()
    const { today, sources, weight, workouts } = data
    const { status, refresh } = sources.workouts
    const week = getWeek({ workouts, meals: [], start: getWeekStart(today) })

    const getLatest = () => {
        if(status === 'loading') return <ComponentLoading type='picks'/>
        if(status === 'error') return <p className='mb-0'>We couldn't load your workouts. <button type='button' className='btn btn-link p-0 align-baseline' onClick={refresh}>Try again</button></p>
        if(workouts.length === 0) return <p className='mb-0'>Nothing in the last {max_weeks + 1} weeks. Every start is good, also a walk of 10 minutes.</p>
        return (
            <>
                <ul className='haid-history symptom-list'>
                    {workouts.slice(0, max_shown).map(dt => <li key={dt.item.id}><ComponentWorkoutCard workout={dt} is_short {...workout_modal} onClick={() => openForm(dt.item)}/></li>)}
                </ul>
                <a className='d-inline-block mt-3' href='/workout/log'>See all your workouts</a>
            </>
        )
    }

    return (
        <>
            <ComponentWorkoutSubNav active='overview'/>
            <div className='workout-grid'>
                <div className='workout-main'>
                    <GetWorkoutWeek data={data} max_weeks={max_weeks}/>
                    <section className='card-box' id='workout-latest'>
                        <div className='smart-head'>
                            <div>
                                <h2 className='card-title'>Latest workouts</h2>
                                <p className='card-caption'>Tap one to change it.</p>
                            </div>
                            <button type='button' className='btn btn-primary' {...workout_modal} onClick={() => openForm()}><FontAwesomeIcon icon={faPlus}/> Log a workout</button>
                        </div>
                        {getLatest()}
                    </section>
                </div>
                <div className='workout-side'>
                    <GetWorkoutIdea data={data} week={week} onstart={(start) => openForm(null, start)}/>
                    <GetWorkoutGoal week={week} source={sources.workouts}/>
                </div>
            </div>
            <ComponentWorkoutModal selected={selected} weight={weight} onchange={refresh}/>
        </>
    )
}

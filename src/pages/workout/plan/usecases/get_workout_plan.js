"use client"
import React from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheck, faPlus } from '@fortawesome/free-solid-svg-icons'
import { getDayLabel } from '../../../../modules/helpers/date'
import useWorkout from '../../../../modules/workout/use_workout'
import { getWorkoutName } from '../../../../modules/workout/week'
import ComponentLoading from '../../../../atoms/loading'
import { ComponentExerciseList } from '../../../../molecules/workout_card'
import ComponentWorkoutModal, { ComponentPlanModal, getPlanStart, plan_modal, useWorkoutForm, workout_modal } from '../../../../organisms/manage_workout'
import ComponentWorkoutSubNav from '../../../../organisms/workout_subnav'

const full_days = { Sun: 'Sunday', Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' }
const chips = { done: ['Done', 'is-good'], today: ['Today', ''], missed: ['Not done yet', 'is-warning'] }

export default function GetWorkoutPlan() {
    //Initial variable. A plan is only done in its own week
    const { today, sources, weight, plan_week } = useWorkout(8)
    const plan_form = useWorkoutForm()
    const workout_form = useWorkoutForm()
    const { plans, workouts } = sources
    // Without the workouts it is not known what is done
    const is_known = workouts.status === 'ready'
    const all = plan_week.flatMap(dt => dt.plans)
    const total_done = all.filter(dt => dt.status === 'done').length

    const getContent = () => {
        if(plans.status === 'loading' || workouts.status === 'loading') return <ComponentLoading type='picks'/>
        if(plans.status === 'error') return <p className='mb-0'>We couldn't load your plan. <button type='button' className='btn btn-link p-0 align-baseline' onClick={plans.refresh}>Try again</button></p>

        return (
            <>
                {!is_known && <p className='smart-notice'>We couldn't load your workouts, so we don't know what is done. <button type='button' className='btn btn-link p-0 align-baseline' onClick={workouts.refresh}>Try again</button></p>}
                <ul className='workout-week'>
                    {
                        plan_week.map(({ name, day, plans: list }) => (
                            <li key={name} className={day === today ? 'is-today' : ''} data-day={name}>
                                <div className='workout-day'>
                                    <h3>{full_days[name]} <small>{getDayLabel(day)}</small></h3>
                                    <button type='button' className='topbar-round' {...plan_modal} onClick={() => plan_form.openForm(null, { day: name })} aria-label={`Plan a workout on ${full_days[name]}`} title='Plan a workout'><FontAwesomeIcon icon={faPlus}/></button>
                                </div>
                                {list.length === 0 && <p className='card-caption'>Rest day</p>}
                                {
                                    list.map(({ item, items, workout, status }) => {
                                        const plan_name = getWorkoutName({ item, items })
                                        const chip = is_known && chips[status]

                                        return (
                                            <div key={item.id} className='workout-plan'>
                                                <button type='button' className='workout-plan-text' {...plan_modal} onClick={() => plan_form.openForm(item)} title='Edit this plan'>
                                                    <span className='haid-history-head'><b>{plan_name}</b>{chip && <span className={`level-chip ${chip[1]}`}>{chip[0]}</span>}</span>
                                                    {item.time && <span>{item.time.slice(0, 5)}</span>}
                                                    <ComponentExerciseList items={items}/>
                                                </button>
                                                {
                                                    is_known && (workout ?
                                                        <button type='button' className='btn btn-link p-0' {...workout_modal} onClick={() => workout_form.openForm(workout.item)}>See what you did</button>
                                                    :
                                                        <button type='button' className='btn btn-light' {...workout_modal} onClick={() => workout_form.openForm(null, getPlanStart(item, day, today))} aria-label={`Mark ${plan_name} as done`}><FontAwesomeIcon icon={faCheck}/> Mark as done</button>)
                                                }
                                            </div>
                                        )
                                    })
                                }
                            </li>
                        ))
                    }
                </ul>
            </>
        )
    }

    const getCaption = () => {
        if(plans.status !== 'ready') return 'The same plan comes back every week.'
        if(all.length === 0) return 'Nothing planned yet. Pick a day, and add what you want to do on it.'
        return `${is_known ? `${total_done} of ${all.length} done this week. ` : ''}The same plan comes back every week.`
    }

    return (
        <>
            <ComponentWorkoutSubNav active='plan'/>
            <section className='card-box' id='workout-plan'>
                <div className='smart-head'>
                    <div>
                        <h2 className='card-title'>This week</h2>
                        <p className='card-caption'>{getCaption()}</p>
                    </div>
                    <button type='button' className='btn btn-primary' {...plan_modal} onClick={() => plan_form.openForm(null, { day: plan_week.find(dt => dt.day === today)?.name })}><FontAwesomeIcon icon={faPlus}/> Plan a workout</button>
                </div>
                {getContent()}
            </section>
            <ComponentPlanModal selected={plan_form.selected} onchange={plans.refresh}/>
            <ComponentWorkoutModal selected={workout_form.selected} weight={weight} onchange={workouts.refresh}/>
        </>
    )
}

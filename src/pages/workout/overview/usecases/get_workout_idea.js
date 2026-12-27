import React from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheck } from '@fortawesome/free-solid-svg-icons'
import haidPhaseTokens from '../../../../design_token/variable/haid_phase'
import useHaidRelation from '../../../../modules/body/use_haid_relation'
import { getIdea } from '../../../../modules/workout/idea'
import { getWorkoutName } from '../../../../modules/workout/week'
import ComponentLoading from '../../../../atoms/loading'
import ComponentPhaseChip from '../../../../atoms/phase_chip'
import { ComponentExerciseList } from '../../../../molecules/workout_card'
import { getPlanStart, workout_modal } from '../../../../organisms/manage_workout'

export default function GetWorkoutIdea({data, week, onstart}) {
    //Initial variable
    const { today, sources, plan_week } = data
    const haid = useHaidRelation()
    const current = haid.summary?.current ?? null
    const plans = plan_week.find(dt => dt.day === today)?.plans ?? []

    if([sources.workouts.status, sources.plans.status, haid.status].includes('loading')) return <ComponentLoading type='lines'/>
    // Without the workouts it is not known what was done, and the card of the week says it
    if(sources.workouts.status === 'error') return null

    const { title, text, plan, tips } = getIdea({ plans, week, today, phase: current ? haidPhaseTokens[current.name] : null })

    return (
        <section className='card-box' id='workout-idea'>
            <div className='smart-head'>
                <h2 className='card-title'>Idea for today</h2>
                {current && <ComponentPhaseChip phase={current}/>}
            </div>
            <h3>{title}</h3>
            {text && <p className='mb-0'>{text}</p>}
            {
                plan &&
                    <div className='workout-plan'>
                        <a className='workout-plan-text' href='/workout/plan' title='Open the weekly plan'>
                            <span className='haid-history-head'><b>{getWorkoutName(plan)}</b>{plan.item.time && <span className='level-chip'>{plan.item.time.slice(0, 5)}</span>}</span>
                            <ComponentExerciseList items={plan.items}/>
                        </a>
                        <button type='button' className='btn btn-light' {...workout_modal} onClick={() => onstart(getPlanStart(plan.item, today, today))}><FontAwesomeIcon icon={faCheck}/> Mark as done</button>
                    </div>
            }
            {
                tips.length > 0 &&
                    <>
                        <p className='mt-3 mb-0'>{current.name === 'haid' ? 'Good during your haid' : `Good in your ${haidPhaseTokens[current.name].name.toLowerCase()} phase`}:</p>
                        <ul className='workout-tips'>{tips.map(dt => <li key={dt}>{dt}</li>)}</ul>
                    </>
            }
            {sources.plans.status === 'error' && <p className='card-caption mt-2'>We couldn't load your weekly plan. <button type='button' className='btn btn-link p-0 align-baseline' onClick={sources.plans.refresh}>Try again</button></p>}
            <p className='card-caption mt-3'>General advice. Stop when something hurts, and ask your doctor first if you are pregnant or have a health problem.</p>
        </section>
    )
}

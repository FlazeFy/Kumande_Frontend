import React from 'react'
import { goals } from '../../../../modules/workout/week'
import ComponentLoading from '../../../../atoms/loading'
import ComponentSegmentBar from '../../../../molecules/segment_bar'

export default function GetWorkoutGoal({week, source}) {
    if(source.status === 'loading') return <ComponentLoading type='stat'/>
    // The card of the week already says that it failed. A goal of 0 would look like nothing was done
    if(source.status === 'error') return null

    return (
        <section className='card-box' id='workout-goal'>
            <h2 className='card-title'>Goal of this week</h2>
            <p className='card-caption'>The least the WHO advises for adults. <a href='/reference'>See the sources</a></p>
            <div className='workout-goal'>
                <p><b>{week.cardio}</b> of {goals.cardio} active minutes</p>
                <ComponentSegmentBar value={Math.min(week.cardio, goals.cardio)} max={goals.cardio} total={12} label='Active minutes'/>
                <p className='card-caption'>Cardio and sport that raise your heartbeat. Hard minutes count twice.</p>
            </div>
            <div className='workout-goal'>
                <p><b>{week.strength}</b> of {goals.strength} days with weights</p>
                <ComponentSegmentBar value={Math.min(week.strength, goals.strength)} max={goals.strength} total={goals.strength} label='Days with weights'/>
                <p className='card-caption'>Machines, dumbbells, or your own body weight.</p>
            </div>
        </section>
    )
}

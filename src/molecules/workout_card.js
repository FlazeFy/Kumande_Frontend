import React from "react"

// Modules
import { parseUTCDatetime } from "../modules/helpers/date"
import { efforts } from "../modules/workout/calorie"
import { getExerciseText } from "../modules/workout/exercise"
import { getWorkoutName } from "../modules/workout/week"

const getTimeText = (val) => parseUTCDatetime(val).toLocaleString('en-US', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false })

// The exercises with their numbers. items are results of readExercise
export function ComponentExerciseList({items}) {
    return (
        <span className='exercise-list'>
            {items.map((dt, idx) => <span key={idx}><b>{dt.name}</b> <span>{getExerciseText(dt)}</span></span>)}
        </span>
    )
}

/**
 * One workout of the user, a button that opens it
 * @param {Object} props - The props object
 * @param {Object} props.workout - From readWorkouts
 * @param {boolean} props.is_short - Without the exercises
 *
 * The other props go to the button
 * @returns {React.Element}
 */
export default function ComponentWorkoutCard({workout, is_short, ...props}) {
    const { item, items, total } = workout

    return (
        <button type='button' className='workout-card' title='Edit this workout' {...props}>
            <span className='haid-history-head'><b>{getWorkoutName(workout)}</b><span className='level-chip'>{efforts.find(dt => dt.key === Number(item.effort))?.name ?? 'Medium'}</span></span>
            <span>{getTimeText(item.workout_at)}</span>
            {!is_short && <ComponentExerciseList items={items}/>}
            <span className='workout-total'>
                {total.minutes > 0 && <span>{total.minutes.toLocaleString('en-US')} min</span>}
                {total.calorie !== null && <span>About {total.calorie.toLocaleString('en-US')} kcal{total.is_partial && ', cardio only'}</span>}
                {total.lifted > 0 && <span>{total.lifted.toLocaleString('en-US')} kg lifted</span>}
            </span>
            {!is_short && item.note && <span className='haid-note'>{item.note}</span>}
        </button>
    )
}

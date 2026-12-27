import React, { useRef, useState } from "react"

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPaste, faPlus } from '@fortawesome/free-solid-svg-icons'

// Modules
import { getDayLabel } from "../modules/helpers/date"
import { getToday, toDay } from "../modules/helpers/haid"
import { getExerciseText, readExercise } from "../modules/workout/exercise"
import { max_exercises, newExercise } from "../modules/workout/form"
import { parseNotes } from "../modules/workout/parse_note"
import exerciseTokens from "../design_token/variable/exercise.json"
import InputExercise from "../molecules/input_exercise"

const example = `18/12/26\nTreadmill: Avg 4,5, incline: 10, dur: 7 min\nPull down: 60 kg, 36\nLateral raise: 10 kg, 3x12`

// Notes from the phone. What is read is shown first, so a wrong number is seen before it is used
const PasteNotes = ({id, onuse, onclose}) => {
    const [text, setText] = useState('')
    const { dates, exercises, unread } = parseNotes(exerciseTokens, text, getToday())
    const is_many = dates.length > 1

    return (
        <div className='workout-notes'>
            <div>
                {/* Not a floating label, long notes would scroll through it */}
                <label className='workout-notes-label' htmlFor={`${id}-notes`}>Paste your notes</label>
                <textarea className='form-control' id={`${id}-notes`} aria-describedby={`${id}-notes-help`} rows={7} maxLength={4000} value={text} onChange={(e) => setText(e.target.value)}></textarea>
            </div>
            <div id={`${id}-notes-help`}>
                {
                    text.trim() === '' ?
                        <>
                            <p className='form-text'>One exercise on each line. The date is optional. Like this:</p>
                            <pre>{example}</pre>
                        </>
                    :
                        <div role='status'>
                            {
                                (exercises.length > 0 || dates.length > 0) &&
                                    <>
                                        <p className='form-text'>This is what I read{dates.length === 1 && <>, on <b>{getDayLabel(toDay(dates[0]), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</b></>}:</p>
                                        <ul className='exercise-list'>
                                            {exercises.map((dt, idx) => <li key={idx}><b>{dt.exercise_name}</b> <span>{getExerciseText(readExercise(exerciseTokens, dt)) || 'No numbers'}</span></li>)}
                                        </ul>
                                    </>
                            }
                            {unread.length > 0 && <p className='smart-notice'>I can't read {unread.map(dt => `"${dt}"`).join(', ')}. Start with the name, then the numbers.</p>}
                            {is_many && <p className='smart-notice'>These notes are about {dates.length} days. Paste one day at a time.</p>}
                        </div>
                }
            </div>
            <div className='workout-notes-action'>
                <button type='button' className='btn btn-primary' disabled={exercises.length === 0 || is_many} onClick={() => onuse(exercises, dates[0])}>Use {exercises.length > 0 ? `${exercises.length} ${exercises.length === 1 ? 'exercise' : 'exercises'}` : 'these notes'}</button>
                <button type='button' className='btn btn-light' onClick={onclose}>Cancel</button>
            </div>
        </div>
    )
}

/**
 * The exercises in the form of a workout or a plan, typed one by one or from notes
 *
 * @param {string} props.id - Every id in it starts with this
 * @param {Array} props.items - From newExercise
 * @param {Function} props.onchange - Called with the new items
 * @param {Function} props.ondate - Called with the date in the notes (YYYY-MM-DD). A plan has no date
 */
export default function ComponentWorkoutExercises({id, items, onchange, ondate}) {
    const [isPaste, setIsPaste] = useState(false)
    const boxRef = useRef(null)
    const is_empty = items.every(dt => dt.exercise_name.trim() === '')

    const add = () => {
        onchange([...items, newExercise(exerciseTokens)])
        // The new one is only there after the render
        setTimeout(() => [...boxRef.current?.querySelectorAll('.exercise-box') ?? []].pop()?.querySelector('input').focus())
    }

    const handleUse = (exercises, date) => {
        onchange([...items.filter(dt => dt.exercise_name.trim() !== ''), ...exercises.map(dt => newExercise(exerciseTokens, dt))])
        if(date && ondate) ondate(date)
        setIsPaste(false)
    }

    return (
        <fieldset className='workout-exercises' ref={boxRef}>
            <legend>Exercises</legend>
            {
                !(isPaste && is_empty) && items.map(item => (
                    <InputExercise key={item.id} id={`${id}-exercise-${item.id}`} item={item}
                        onchange={(val) => onchange(items.map(dt => dt.id === item.id ? val : dt))} onremove={() => onchange(items.filter(dt => dt.id !== item.id))}/>
                ))
            }
            {
                isPaste ? <PasteNotes id={id} onuse={handleUse} onclose={() => setIsPaste(false)}/> :
                    <div className='workout-notes-action'>
                        <button type='button' className='btn btn-light' disabled={items.length >= max_exercises} onClick={add}><FontAwesomeIcon icon={faPlus}/> Add exercise</button>
                        <button type='button' className='btn btn-light' onClick={() => setIsPaste(true)}><FontAwesomeIcon icon={faPaste}/> Paste notes</button>
                    </div>
            }
        </fieldset>
    )
}

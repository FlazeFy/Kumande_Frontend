import React, { useEffect, useRef, useState } from "react"

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faXmark } from '@fortawesome/free-solid-svg-icons'

// Modules
import { fields, searchExercises, types } from "../modules/workout/exercise"
import { getFields, max_name, setExerciseName } from "../modules/workout/form"
import exerciseTokens from "../design_token/variable/exercise.json"

const steps = { ArrowDown: 1, ArrowUp: -1 }
const kinds = [{ key: 'strength', name: 'Weights' }, { key: 'cardio', name: 'Cardio' }]

/**
 * This component used for one exercise with its numbers. The numbers it asks for depend on the exercise
 * @param {Object} props - The props object
 * @param {string} props.id - Id of the name field, the other ids start with it
 * @param {Object} props.item - From newExercise
 * @param {function} props.onchange - Called with the new item
 * @param {function} props.onremove - Called when it is taken out
 *
 * @returns {React.Element}
 */
export default function InputExercise({id, item, onchange, onremove}) {
    const [isOpen, setIsOpen] = useState(false)
    const [active, setActive] = useState(-1)
    const inputRef = useRef(null)
    const name = item.exercise_name.trim()
    const results = isOpen ? searchExercises(exerciseTokens, name) : []
    const row = exerciseTokens.find(dt => dt.key === item.exercise_key)
    const label = name || 'this exercise'
    const is_list = results.length > 0

    // Escape closes the list, and not the whole form. Bootstrap hears the key before React does, so it is stopped on the field itself
    useEffect(() => {
        const input = inputRef.current
        const handleEscape = (e) => {
            if(e.key !== 'Escape') return
            e.stopPropagation()
            setIsOpen(false)
        }
        if(is_list) input.addEventListener('keydown', handleEscape)
        return () => input.removeEventListener('keydown', handleEscape)
    }, [is_list])

    const pick = (val) => {
        onchange(setExerciseName(exerciseTokens, item, val))
        setIsOpen(false)
        setActive(-1)
    }

    const handleKeyDown = (e) => {
        if(steps[e.key] && is_list){
            e.preventDefault()
            setActive(active < 0 && steps[e.key] < 0 ? results.length - 1 : (active + steps[e.key] + results.length) % results.length)
        } else if(e.key === 'Enter'){
            // Enter in the name never sends the form
            e.preventDefault()
            if(results[active]) pick(results[active].name)
            else setIsOpen(false)
        }
    }

    return (
        <div className='exercise-box' role='group' aria-label={name || 'New exercise'}>
            <div className='exercise-name'>
                <div className='ingredient-input'>
                    <div className='form-floating'>
                        <input type='text' className='form-control' id={id} ref={inputRef} placeholder='Exercise' autoComplete='off' maxLength={max_name} value={item.exercise_name}
                            role='combobox' aria-autocomplete='list' aria-expanded={is_list} aria-controls={`${id}-list`} aria-activedescendant={results[active] ? `${id}-${results[active].key}` : undefined}
                            onChange={(e) => {
                                onchange(setExerciseName(exerciseTokens, item, e.target.value))
                                setIsOpen(true)
                                setActive(-1)
                            }} onKeyDown={handleKeyDown} onBlur={() => setIsOpen(false)}/>
                        <label htmlFor={id}>Exercise</label>
                    </div>
                    {
                        is_list &&
                            // The field keeps the focus, or the list is gone before the tap
                            <ul className='ingredient-list' id={`${id}-list`} role='listbox' aria-label='Exercises' onMouseDown={(e) => e.preventDefault()}>
                                {
                                    results.map((dt, idx) => (
                                        // The keyboard picks an option from the input
                                        // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                                        <li key={dt.key} id={`${id}-${dt.key}`} role='option' aria-selected={idx === active} onClick={() => pick(dt.name)}>
                                            <b>{dt.name}</b><span className='level-chip'>{types[dt.type]}</span>
                                        </li>
                                    ))
                                }
                            </ul>
                    }
                </div>
                <button type='button' className='topbar-round' onClick={onremove} aria-label={`Remove ${label}`} title='Remove'><FontAwesomeIcon icon={faXmark}/></button>
            </div>
            {
                name !== '' && !row && !isOpen &&
                    <div className='exercise-kind'>
                        <p className='form-text' id={`${id}-kind`}>Not in our list. What is it?</p>
                        <div className='tag-picker' role='group' aria-labelledby={`${id}-kind`}>
                            {kinds.map(dt => <button type='button' key={dt.key} aria-pressed={item.kind === dt.key} onClick={() => onchange({ ...item, kind: dt.key })}>{dt.name}</button>)}
                        </div>
                    </div>
            }
            <div className='exercise-numbers'>
                {
                    getFields(exerciseTokens, item).map(key => (
                        <label key={key}>
                            <span>{fields[key].name} {['speed', 'incline', 'distance', 'weight'].includes(key) && <small>{fields[key].unit}</small>}</span>
                            {/* A number field refuses the comma of "4,5" on some phones */}
                            <input type='text' inputMode={fields[key].step === 1 ? 'numeric' : 'decimal'} className='form-control' id={`${id}-${key}`} autoComplete='off' maxLength={8} value={item[key]} onChange={(e) => onchange({ ...item, [key]: e.target.value })}/>
                        </label>
                    ))
                }
            </div>
        </div>
    )
}

import React, { useEffect, useMemo, useRef, useState } from "react"

// Modules
import { detectIngredients, findIngredient, normalizeName, searchIngredients } from "../modules/ingredient/match_ingredient"
import useIngredient from "../modules/ingredient/use_ingredient"

const steps = { ArrowDown: 1, ArrowUp: -1 }

/**
 * This component used for picking the main ingredient. It suggests while typing, and guesses from the name of the consume below the field
 * @param {Object} props - The props object
 * @param {string} props.id - Id of the input
 * @param {string} props.value - The name of the ingredient. It can be one that is not in the list
 * @param {string} props.consume_name - The guess comes from this name
 * @param {function} props.onchange - Called with the new name
 *
 * @returns {React.Element}
 */
export default function InputIngredient({id, value, consume_name, onchange}) {
    const index = useIngredient()
    const [isOpen, setIsOpen] = useState(false)
    const [active, setActive] = useState(-1)
    const listRef = useRef(null)

    const results = useMemo(() => isOpen ? searchIngredients(index, value) : [], [index, isOpen, value])
    const guesses = useMemo(() => detectIngredients(index, consume_name), [index, consume_name])
    const is_new = isOpen && results.length === 0 && value.trim().length > 2
    const is_list = results.length > 0

    useEffect(() => {
        listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' })
    }, [active])

    const close = () => {
        setIsOpen(false)
        setActive(-1)
    }

    const pick = (name) => {
        onchange(name)
        close()
    }

    // "ayam" and "Chicken" are the same ingredient, so they are saved with the same name
    const commit = () => {
        const name = findIngredient(index, value)?.name
        if(name && name !== value) onchange(name)
        close()
    }

    const handleKeyDown = (e) => {
        if(steps[e.key]){
            e.preventDefault()
            if(!isOpen) setIsOpen(true)
            else if(is_list) setActive(active < 0 && steps[e.key] < 0 ? results.length - 1 : (active + steps[e.key] + results.length) % results.length)
        } else if(e.key === 'Enter'){
            // Without a choice, Enter sends the form like in the other fields
            if(results[active]){
                e.preventDefault()
                pick(results[active].row.name)
            } else {
                commit()
            }
        } else if(e.key === 'Escape'){
            close()
        }
    }

    return (
        <div className='ingredient-field'>
            <div className='ingredient-input'>
                <div className="form-floating">
                    <input type="text" className="form-control" id={id} placeholder="Main ingredient" autoComplete="off" required maxLength={75} value={value}
                        role="combobox" aria-autocomplete="list" aria-expanded={is_list} aria-controls={is_list ? `${id}-list` : undefined} aria-activedescendant={results[active] ? `${id}-${active}` : undefined}
                        onChange={(e) => {
                            onchange(e.target.value)
                            setIsOpen(true)
                            setActive(-1)
                        }} onKeyDown={handleKeyDown} onBlur={commit}/>
                    <label htmlFor={id}>Main ingredient</label>
                </div>
                {
                    is_list &&
                        // The input keeps the focus, so a choice is not lost by the blur
                        <ul className='ingredient-list' id={`${id}-list`} role="listbox" aria-label="Main ingredient" ref={listRef} onMouseDown={(e) => e.preventDefault()}>
                            {
                                results.map(({ row, matched }, idx) => (
                                    // The keyboard picks an option from the input
                                    // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                                    <li key={row.name} id={`${id}-${idx}`} role="option" aria-selected={idx === active} onClick={() => pick(row.name)}>
                                        <span><b>{row.name}</b>{normalizeName(matched) !== normalizeName(row.name) && <small> {matched}</small>}</span>
                                        {row.category && <span className='level-chip'>{row.category}</span>}
                                    </li>
                                ))
                            }
                        </ul>
                }
            </div>
            {is_new && <p className='past-caption'>Not in our list yet. You can still save it.</p>}
            {
                guesses.length > 0 &&
                    <div className='ingredient-guess'>
                        <p className='past-caption' id={`${id}-guess`}>Suggested from the name</p>
                        <div className='tag-picker' role="group" aria-labelledby={`${id}-guess`}>
                            {
                                guesses.map(row => (
                                    <button type='button' key={row.name} aria-pressed={normalizeName(value) === normalizeName(row.name)} onClick={() => pick(row.name)}>{row.name}</button>
                                ))
                            }
                        </div>
                    </div>
            }
        </div>
    )
}

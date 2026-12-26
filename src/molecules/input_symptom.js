import React, { useEffect, useMemo, useRef, useState } from "react"

// Modules
import { searchSymptoms } from "../modules/smartdoc/search_symptom"

const steps = { ArrowDown: 1, ArrowUp: -1 }

/**
 * This component used for picking a symptom. The result is always shown below the search, grouped by type
 * @param {Object} props - The props object
 * @param {string} props.id - Id of the input
 * @param {string} props.value - The key of the symptom
 * @param {Array} props.options - Rows of symptom.json
 * @param {function} props.onchange - Called with the new key
 *
 * @returns {React.Element}
 */
export default function InputSymptom({id, value, options, onchange}) {
    const [search, setSearch] = useState('')
    const [active, setActive] = useState(-1)
    const [isChanging, setIsChanging] = useState(false)
    const inputRef = useRef(null)
    const changeRef = useRef(null)
    const listRef = useRef(null)
    const isMoved = useRef(false)

    const picked = options.find(dt => dt.key === value)
    const is_list = isChanging || !picked
    const groups = useMemo(() => searchSymptoms(options, search), [options, search])
    const results = groups.flatMap(dt => dt.items)

    // The search and the picked symptom replace each other, so the focus has to go along
    useEffect(() => {
        if(isMoved.current) (is_list ? inputRef : changeRef).current?.focus()
        isMoved.current = false
    }, [is_list])

    useEffect(() => {
        listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
    }, [active])

    const move = (is_changing) => {
        isMoved.current = true
        setIsChanging(is_changing)
        setSearch('')
        setActive(-1)
    }

    const pick = (key) => {
        onchange(key)
        move(false)
    }

    const handleKeyDown = (e) => {
        if(steps[e.key] && results.length > 0){
            e.preventDefault()
            setActive(active < 0 && steps[e.key] < 0 ? results.length - 1 : (active + steps[e.key] + results.length) % results.length)
        } else if(e.key === 'Enter'){
            // Enter in the search never sends the form
            e.preventDefault()
            const result = results[active] ?? (results.length === 1 ? results[0] : null)
            if(result) pick(result.row.key)
        }
    }

    if(!is_list) return (
        <div className='symptom-picked'>
            <div>
                <p><b>{picked.name}</b> <span className='level-chip'>{picked.group}</span></p>
                <p className='symptom-desc'>{picked.desc}</p>
            </div>
            <button type='button' className='btn btn-light' ref={changeRef} onClick={() => move(true)} aria-label={`Change ${picked.name}`}>Change</button>
        </div>
    )

    return (
        <div>
            <div className="form-floating">
                <input type="search" className="form-control" id={id} ref={inputRef} placeholder="What did you feel?" autoComplete="off" maxLength={75} value={search}
                    role="combobox" aria-autocomplete="list" aria-expanded={results.length > 0} aria-controls={`${id}-list`} aria-activedescendant={results[active] ? `${id}-${results[active].row.key}` : undefined} aria-describedby={`${id}-help`}
                    onChange={(e) => {
                        setSearch(e.target.value)
                        setActive(-1)
                        if(listRef.current) listRef.current.scrollTop = 0
                    }} onKeyDown={handleKeyDown}/>
                <label htmlFor={id}>What did you feel?</label>
            </div>
            <p className='form-text' id={`${id}-help`} role='status'>
                {
                    search.trim() === '' ? 'Search in English or Indonesian, or pick one below.' :
                    results.length === 0 ? 'Nothing found. Try another or a shorter word.' : `${results.length} found`
                }
            </p>
            <div className='symptom-options' id={`${id}-list`} role="listbox" aria-label="Symptoms" ref={listRef} hidden={results.length === 0}>
                {
                    groups.map((group, idx) => (
                        <ul key={group.name} role="group" aria-labelledby={`${id}-group-${idx}`}>
                            <li role="presentation" className='symptom-group' id={`${id}-group-${idx}`}>{group.name}</li>
                            {
                                group.items.map(({ row, matched }) => (
                                    // The keyboard picks an option from the input
                                    // eslint-disable-next-line jsx-a11y/click-events-have-key-events
                                    <li key={row.key} id={`${id}-${row.key}`} role="option" aria-selected={row === results[active]?.row} onClick={() => pick(row.key)}>
                                        <b>{row.name}</b>{matched && <small> {matched}</small>}
                                        <span className='symptom-desc'>{row.desc}</span>
                                    </li>
                                ))
                            }
                        </ul>
                    ))
                }
            </div>
        </div>
    )
}

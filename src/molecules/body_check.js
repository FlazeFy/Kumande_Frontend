import React, { useEffect, useState } from "react"

// Font awesome
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faBan, faCircleCheck, faCircleQuestion, faTriangleExclamation } from "@fortawesome/free-solid-svg-icons"
import ComponentPhaseChip from "../atoms/phase_chip"

export const body_levels = {
    prohibited: { label: 'Prohibited', tone: 'danger', icon: faBan },
    warning: { label: 'Warning', tone: 'warning', icon: faTriangleExclamation },
    safe: { label: 'Safe to consume', tone: 'good', icon: faCircleCheck },
    unknown: { label: "Can't be checked", tone: '', icon: faCircleQuestion },
    empty: { label: 'Not checked yet', tone: '', icon: faCircleQuestion }
}

// While typing, the answer waits for a short break. Otherwise it changes on every letter
const typing_delay = 400

const getSafeText = ({ total, total_allergy }) => 
    `Nothing speaks against it in the ${total === 1 ? 'one body number' : `${total} body numbers`} we have${total_allergy > 0 ? ', or in your allergies' : ''}.`

/**
 * The reasons of one checked ingredient. A safe one without a rule still says why it is safe
 */
export function ComponentBodyReason({result}) {
    if(result.reasons.length === 0) return result.level === 'safe' ? <p>{getSafeText(result)}</p> : null

    return (
        <ul>
            {
                result.reasons.map(dt => (
                    <li key={`${dt.title}_${dt.level}`}>
                        <span className={`level-chip is-${body_levels[dt.level].tone}`}>{dt.level === 'safe' ? 'Good' : body_levels[dt.level].label}</span> <b>{dt.title}</b>
                        <p>{dt.text}</p>
                    </li>
                ))
            }
        </ul>
    )
}

/**
 * This component shows if a main ingredient is safe, needs a warning, or is prohibited for the user, and why
 * @param {Object} props - The props object
 * @param {Object} props.body - Result of useBodyCheck
 * @param {string} props.name - The main ingredient
 * @param {string} props.consume_name - Allergies are searched in this name too
 * @param {number} props.day - The day it is eaten, as a whole number like in haid.js. Today when it is left out
 * @param {boolean} props.is_body_page - Hides the link to the body info when the user is already there
 *
 * @returns {React.Element}
 */
export default function ComponentBodyCheck({body, name, consume_name, day, is_body_page}) {
    const [shown, setShown] = useState({ name, consume_name })

    useEffect(() => {
        const timer = setTimeout(() => setShown({ name, consume_name }), typing_delay)
        return () => clearTimeout(timer)
    }, [name, consume_name])

    const getContent = () => {
        if(!name?.trim() || !shown.name?.trim() || body.status === 'loading') return null

        if(body.status === 'error') return (
            <section className='body-check'>
                <p>We couldn't load your body info, so {shown.name.trim()} is not checked. <button type='button' className='btn btn-link p-0 align-baseline' onClick={body.refresh}>Try again</button></p>
            </section>
        )

        const result = body.check(shown.name, shown.consume_name, day)
        const { label, tone, icon } = body_levels[result.level]

        return (
            <section className={`body-check is-${tone || 'neutral'}`} data-level={result.level}>
                <h3><FontAwesomeIcon icon={icon}/> {result.name} : {label}</h3>
                <ComponentBodyReason result={result}/>
                {result.level === 'unknown' && <p>We don't know this ingredient yet, so we can't say if it is safe for you.</p>}
                {
                    result.total === 0 &&
                        <p>
                            {result.level === 'empty' && result.total_allergy > 0 && "It doesn't match your allergies. "}
                            Add at least one body number to check it against your health.
                            {!is_body_page && <> <a href='/medstory/mybody' target='_blank' rel='noreferrer'>Open My Body Info</a></>}
                        </p>
                }
                {
                    result.tips.length > 0 &&
                        <div className='body-check-phase'>
                            <ComponentPhaseChip phase={result.phase}/>
                            <ul>
                                {
                                    result.tips.map(dt => (
                                        <li key={dt.trait}>
                                            <span className={dt.effect === 'good' ? 'level-chip is-good' : 'level-chip'}>{dt.effect === 'good' ? 'Good' : 'Go easy'}</span> <b>{dt.title}</b>
                                            <p>{dt.reason}</p>
                                        </li>
                                    ))
                                }
                            </ul>
                        </div>
                }
                {result.level !== 'empty' && result.level !== 'unknown' && <p className='body-check-note'>Only a guide from your latest numbers and the main ingredient. It doesn't replace your doctor.</p>}
            </section>
        )
    }

    return <div className='body-check-holder' aria-live='polite'>{getContent()}</div>
}

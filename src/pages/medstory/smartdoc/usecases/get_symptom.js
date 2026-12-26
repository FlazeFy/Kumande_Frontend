"use client"
import React, { useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { getLocal } from '../../../../modules/storages/local'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus } from '@fortawesome/free-solid-svg-icons'
import { parseUTCDatetime } from '../../../../modules/helpers/date'
import { getMealCount, joinNames } from '../../../../modules/smartdoc/briefing'
import { severities } from '../../../../modules/smartdoc/symptom_pattern'
import symptomTokens from '../../../../design_token/variable/symptom.json'
import haidPhaseTokens from '../../../../design_token/variable/haid_phase'
import ComponentLoading from '../../../../atoms/loading'
import { urgent_text } from './manage_symptom'

const max_shown = 5
const names = Object.fromEntries(symptomTokens.map(dt => [dt.key, dt.name]))
const getTimeText = (val) => parseUTCDatetime(val).toLocaleString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false })

export default function GetSymptom({doc, modal, onopen}) {
    //Initial variable
    const { body, patterns, sources: { symptoms, meals } } = doc
    const [isAll, setIsAll] = useState(false)
    const [adding, setAdding] = useState(null)
    const sorted = [...symptoms.rows].sort((a, b) => parseUTCDatetime(b.started_at) - parseUTCDatetime(a.started_at))

    // Services
    const addAllergy = async (name) => {
        const answer = await Swal.fire({
            icon: 'question',
            title: `Add ${name} to your allergies?`,
            text: 'Every meal is checked for it from now on. You can remove it in Allergic.',
            showCancelButton: true,
            confirmButtonText: 'Yes, add it'
        })
        if(!answer.isConfirmed) return

        setAdding(name)
        try {
            await Axios.post(`${process.env.GATSBY_API_URL}/api/v1/analytic/allergic`, { allergic_context: name, allergic_desc: 'Added from SmartDoc' }, {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getLocal('token_key')}`
                }
            })
            await body.refresh()
            Swal.fire({ icon: 'success', title: 'Success!', text: `${name} is in your allergies now` })
        } catch (error) {
            Swal.fire({ icon: 'error', title: 'Something went wrong!', text: error.response?.data?.message ?? `${name} is not added` })
        } finally {
            setAdding(null)
        }
    }

    const getSuspect = (pattern, { name, followed, total, other_followed, other_total, foods, is_known }) => (
        <li key={name} data-food={name}>
            <b>May be linked to {name}</b>
            <p>
                It came after {followed} of {getMealCount(total)} with {foods ? `${name.toLowerCase()} (${joinNames(foods.slice(0, 3).map(dt => dt.name))})` : name}, and after {other_followed} of {other_total} other meals. 
                {pattern.is_urgent ? " Don't eat it again before a doctor has checked it." : ' Leave it out for 2 to 4 weeks and see if it gets better. Ask a doctor or dietitian before you leave out more than one food.'}
            </p>
            {
                pattern.is_allergy && (is_known ? 
                    <p>It is already in your allergies.</p> 
                : 
                    <button type='button' className='btn btn-light' disabled={adding !== null} onClick={() => addAllergy(name)}><FontAwesomeIcon icon={faPlus}/> {adding === name ? 'Adding...' : `Add ${name} to allergies`}</button>)
            }
        </li>
    )

    const getFoodText = ({ is_searched, need, suspects }) => {
        if(!is_searched) return 'Food is usually not the direct reason for this, so it is only compared with your cycle and body numbers.'
        if(meals.status === 'error') return "We couldn't load your meals, so it is not compared with your food."
        if(need > 0) return `Log it ${need} more ${need === 1 ? 'time' : 'times'}, then SmartDoc looks for a food that often comes before it.`
        return suspects.length === 0 ? 'No food stands out. It came after many different meals, or there are not enough meals to compare.' : null
    }

    const getPattern = (pattern) => {
        const { key, name, total, is_urgent, phase, links, suspects } = pattern
        const food_text = getFoodText(pattern)
        const tone = is_urgent ? 'danger' : suspects.length > 0 || links.length > 0 ? 'warning' : 'neutral'

        return (
            <article className={`body-check is-${tone}`} key={key} data-symptom={key}>
                <h3>{name}, {total} {total === 1 ? 'time' : 'times'}</h3>
                {is_urgent && <p>{urgent_text}</p>}
                {
                    (suspects.length > 0 || links.length > 0) &&
                        <ul>
                            {suspects.map(dt => getSuspect(pattern, dt))}
                            {links.map(dt => <li key={dt.metric}><b>{dt.title}</b><p>{dt.text}</p></li>)}
                        </ul>
                }
                {phase && <p>{phase.total} of the {phase.all} days with it were in your {haidPhaseTokens[phase.name].name.toLowerCase()} phase, so your cycle can be the reason. Food is only compared within that phase.</p>}
                {food_text && <p>{food_text}</p>}
            </article>
        )
    }

    const getContent = () => {
        if(symptoms.status === 'loading' || body.status === 'loading' || meals.status === 'loading') return <ComponentLoading type='picks'/>
        if(symptoms.status === 'error') return <p className='mb-0'>We couldn't load your symptoms. <button type='button' className='btn btn-link p-0 align-baseline' onClick={symptoms.refresh}>Try again</button></p>
        if(sorted.length === 0) return <p className='mb-0'>No symptom yet. When you feel something, log it here with the time it started. After 3 times, SmartDoc looks for the food that often comes before it.</p>

        return (
            <div className='smart-symptom'>
                <div>
                    <h3>Your diary</h3>
                    <ul className='haid-history'>
                        {
                            sorted.slice(0, isAll ? undefined : max_shown).map(dt => (
                                <li key={dt.id}>
                                    <button type='button' {...modal} onClick={() => onopen(dt)} title='Edit this symptom'>
                                        <span className='haid-history-head'><b>{names[dt.symptom] ?? dt.symptom}</b><span className='level-chip'>{severities.find(item => item.key === Number(dt.severity))?.name}</span></span>
                                        <span>{getTimeText(dt.started_at)}</span>
                                        {dt.note && <span className='haid-note'>{dt.note}</span>}
                                    </button>
                                </li>
                            ))
                        }
                    </ul>
                    {sorted.length > max_shown && <button type='button' className='btn btn-link p-0 mt-2' onClick={() => setIsAll(prev => !prev)}>{isAll ? 'Show less' : `Show all ${sorted.length}`}</button>}
                </div>
                <div>
                    <h3>What it shows</h3>
                    <div className='smart-pattern'>{patterns.map(getPattern)}</div>
                </div>
            </div>
        )
    }

    return (
        <section className='card-box' id='symptom'>
            <div className='smart-head'>
                <div>
                    <h2 className='card-title'>Symptom diary</h2>
                    <p className='card-caption'>Log how you feel, and see what may be behind it. A pattern is a hint for your doctor, not a proof.</p>
                </div>
                <button type='button' className='btn btn-light' {...modal} onClick={() => onopen()}><FontAwesomeIcon icon={faPlus}/> Add symptom</button>
            </div>
            {getContent()}
        </section>
    )
}

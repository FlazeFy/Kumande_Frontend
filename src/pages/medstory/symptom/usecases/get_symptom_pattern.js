"use client"
import React, { useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { getLocal } from '../../../../modules/storages/local'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus } from '@fortawesome/free-solid-svg-icons'
import { getMealCount, joinNames } from '../../../../modules/smartdoc/briefing'
import haidPhaseTokens from '../../../../design_token/variable/haid_phase'
import ComponentLoading from '../../../../atoms/loading'

export default function GetSymptomPattern({doc}) {
    //Initial variable
    const { body, patterns, sources: { symptoms, meals } } = doc
    const [adding, setAdding] = useState(null)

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

    const getSuspect = (pattern, { name, followed, total, other_followed, other_total, foods, trait, is_known, is_allergy }) => (
        <li key={name} data-food={name}>
            <b>May be linked to {name}</b>
            <p>
                It came after {followed} of {getMealCount(total)} with {foods ? `${name.toLowerCase()} (${joinNames(foods.slice(0, 3).map(dt => dt.name))})` : name}, and after {other_followed} of {other_total} other meals. 
                {pattern.is_urgent ? " Don't eat it again before a doctor has checked it." : trait === 'high_fiber' ? " Fiber is good for you, so don't stop eating it. Try smaller portions for 2 to 4 weeks and see if it gets better." : ' Leave it out for 2 to 4 weeks and see if it gets better. Ask a doctor or dietitian before you leave out more than one food.'}
            </p>
            {
                is_allergy && (is_known ?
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
        const { key, name, total, urgent, phase, links, suspects } = pattern
        const food_text = getFoodText(pattern)
        const tone = urgent ? 'danger' : suspects.length > 0 || links.length > 0 ? 'warning' : 'neutral'

        return (
            <article className={`body-check is-${tone}`} key={key} data-symptom={key}>
                <h3>{name}, {total} {total === 1 ? 'time' : 'times'}</h3>
                {urgent && <p>{urgent.reason} {urgent.now}</p>}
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
        if(body.status === 'loading' || meals.status === 'loading') return <ComponentLoading type='picks'/>

        return <div className='smart-pattern'>{patterns.map(getPattern)}</div>
    }

    // The diary above already says that it is empty, or that it can't be loaded
    if(symptoms.rows.length === 0) return null

    return (
        <section className='card-box' id='symptom-pattern'>
            <div className='smart-head'>
                <div>
                    <h2 className='card-title'>What it shows</h2>
                    <p className='card-caption'>Your symptoms next to your meals, body numbers, and haid. A pattern is a hint for your doctor, not a proof.</p>
                </div>
            </div>
            {getContent()}
        </section>
    )
}

"use client"
import React, { useEffect, useMemo, useState } from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBowlRice, faCircleMinus, faHeart, faPersonWalking } from '@fortawesome/free-solid-svg-icons'
import haidPhaseTokens from '../../../../design_token/variable/haid_phase'
import { phase_order } from '../../../../modules/helpers/haid'
import { getPhaseFoods } from '../../../../modules/body/haid_relation'

// The food comes from the rules, so it can follow the body info. The other lines are the same for everyone
const groups = [
    { key: 'eat', effect: 'good', title: 'Good to eat', icon: faBowlRice },
    { key: 'limit', effect: 'limit', title: 'Better to limit', icon: faCircleMinus },
    { key: 'move', title: 'Move', icon: faPersonWalking },
    { key: 'care', title: 'Take care', icon: faHeart }
]

export default function GetPhaseRecommendation({current, body}) {
    //Initial variable
    const [selected, setSelected] = useState(current ?? phase_order[0])
    const phase = haidPhaseTokens[selected] ?? haidPhaseTokens[phase_order[0]]
    const { status, index, check, haid } = body
    // Weak kidneys need a personal plan, for protein and minerals that our list knows nothing about
    const is_own_plan = body.readings.egfr?.status === 'Very Low'
    const foods = useMemo(() => getPhaseFoods({ rows: index.rows, rules: haid.food_rules, phase: selected, check: status === 'ready' && !is_own_plan ? check : null }), [index, haid, selected, status, check, is_own_plan])

    // Saving a haid can move the user to another phase
    useEffect(() => {
        if(current) setSelected(current)
    }, [current])

    const getSource = () => {
        if(status === 'loading') return null
        if(status === 'error') return <>We couldn't load your body info, so no food is picked for you. <button type='button' className='btn btn-link p-0 align-baseline' onClick={body.refresh}>Try again</button></>
        if(is_own_plan) return 'Your kidney number is very low, so no food is picked here. Ask your doctor or dietitian for a food plan.'
        if(Object.keys(body.readings).length === 0) return <>These fit most people. <a href='/medstory/mybody'>Add your body numbers</a> to leave out what doesn't fit you.</>
        return 'Picked with your body info and allergies.'
    }

    return (
        <section className='card-box'>
            <h2 className='card-title'>{selected === current ? 'For you now' : `In your ${phase.name.toLowerCase()} phase`}</h2>
            <div className='phase-tabs' role='group' aria-label='Phase'>
                {
                    phase_order.map(name => (
                        <button key={name} className={`is-${name}`} aria-pressed={selected === name} onClick={() => setSelected(name)}>
                            <i></i>{haidPhaseTokens[name].name}
                        </button>
                    ))
                }
            </div>
            <p className='phase-summary'>{phase.summary}</p>
            <p className='card-caption mb-3' id='phase-source-holder'>{getSource()}</p>
            <div className='phase-advice' id='phase-advice-holder'>
                {
                    groups.map(({ key, effect, title, icon }) => (
                        <div key={key}>
                            <h3><FontAwesomeIcon icon={icon} fixedWidth/> {title}</h3>
                            {
                                foods.filter(dt => dt.effect === effect).map(dt => (
                                    <div className='phase-food' key={dt.trait} data-trait={dt.trait}>
                                        <b>{dt.title}</b>
                                        <p>{dt.reason}</p>
                                        {effect === 'good' && dt.picks.length > 0 && <p className='phase-pick'>{dt.picks.map(name => <span className='level-chip is-good' key={name}>{name}</span>)}</p>}
                                        {effect === 'limit' && dt.picks.length > 0 && <p>Like {dt.picks.join(', ').toLowerCase()}.</p>}
                                        {
                                            dt.avoided &&
                                                <p className='phase-avoid'>Left out for you: {dt.avoided.names.join(', ')}{dt.avoided.more > 0 && ` and ${dt.avoided.more} more`}. Because of {dt.avoided.because.join(', and ')}.</p>
                                        }
                                    </div>
                                ))
                            }
                            <ul>{phase[key].map(text => <li key={text}>{text}</li>)}</ul>
                        </div>
                    ))
                }
            </div>
        </section>
    )
}

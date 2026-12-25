"use client"
import React, { useEffect, useState } from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBowlRice, faCircleMinus, faHeart, faPersonWalking } from '@fortawesome/free-solid-svg-icons'
import haidPhaseTokens from '../../../../design_token/variable/haid_phase'
import { phase_order } from '../../../../modules/helpers/haid'

const groups = [
    { key: 'eat', title: 'Good to eat', icon: faBowlRice },
    { key: 'limit', title: 'Better to limit', icon: faCircleMinus },
    { key: 'move', title: 'Move', icon: faPersonWalking },
    { key: 'care', title: 'Take care', icon: faHeart }
]

export default function GetPhaseRecommendation({current}) {
    //Initial variable
    const [selected, setSelected] = useState(current ?? phase_order[0])
    const phase = haidPhaseTokens[selected] ?? haidPhaseTokens[phase_order[0]]

    // Saving a haid can move the user to another phase
    useEffect(() => {
        if(current) setSelected(current)
    }, [current])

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
            <div className='phase-advice' id='phase-advice-holder'>
                {
                    groups.map(dt => (
                        <div key={dt.key}>
                            <h3><FontAwesomeIcon icon={dt.icon} fixedWidth/> {dt.title}</h3>
                            <ul>{phase[dt.key].map(text => <li key={text}>{text}</li>)}</ul>
                        </div>
                    ))
                }
            </div>
        </section>
    )
}

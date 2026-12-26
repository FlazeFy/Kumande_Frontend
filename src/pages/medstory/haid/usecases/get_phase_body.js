"use client"
import React from 'react'
import { getCycleAlerts, getReadingNotes } from '../../../../modules/body/haid_relation'
import { toDate } from '../../../../modules/helpers/haid'
import ComponentCycleAlert from '../../../../molecules/cycle_alert'
import ComponentPhaseChip from '../../../../atoms/phase_chip'
import ComponentLoading from '../../../../atoms/loading'

export default function GetPhaseBody({body, summary}) {
    const { status, readings, haid } = body
    const alerts = getCycleAlerts({ rules: haid.metric_rules, readings, summary })
    const notes = getReadingNotes({ rules: haid.metric_rules, readings, summary })
    // Most numbers don't move with the cycle, so only the ones that do are here
    const moving = Object.entries(readings).filter(([key]) => notes[key].texts.length > 0)

    const getContent = () => {
        if(status === 'loading') return <ComponentLoading type='chips'/>
        if(status === 'error') return <p className='mb-0'>We couldn't load your body info. <button type='button' className='btn btn-link p-0 align-baseline' onClick={body.refresh}>Try again</button></p>
        if(Object.keys(readings).length === 0) return <p className='mb-0'>Add your body numbers to see what your phase does to them, and what to watch. <a href='/medstory/mybody'>Open My Body Info</a></p>

        return (
            <>
                <ComponentCycleAlert alerts={alerts}/>
                {alerts.length === 0 && <p>Nothing in your numbers needs extra care in this phase.</p>}
                {
                    moving.length > 0 &&
                        <>
                            <h3>Numbers that can move with your cycle</h3>
                            <ul className='cycle-reading'>
                                {
                                    moving.map(([key, { metric, text, status, tone }]) => (
                                        <li key={key}>
                                            <p><b>{metric.name} {text}</b> <span className={`level-chip is-${tone}`}>{status}</span></p>
                                            {notes[key].phase && <p>Measured {toDate(notes[key].day)} <ComponentPhaseChip phase={notes[key].phase}/></p>}
                                            {notes[key].texts.map(note => <p key={note}>{note}</p>)}
                                        </li>
                                    ))
                                }
                            </ul>
                        </>
                }
                {!readings.hemoglobin && <p className='mb-0'>You have no hemoglobin yet. With a haid it is the most useful number to have, because it shows if you lose too much iron. <a href='/medstory/mybody'>Add it</a></p>}
            </>
        )
    }

    return (
        <section className='card-box cycle-body' id='phase-body-holder'>
            <h2 className='card-title'>Your body in this phase</h2>
            <p className='card-caption'>From your latest body info. A guide, not a diagnosis.</p>
            {getContent()}
        </section>
    )
}

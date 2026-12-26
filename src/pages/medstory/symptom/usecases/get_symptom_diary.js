"use client"
import React, { useState } from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus } from '@fortawesome/free-solid-svg-icons'
import { parseUTCDatetime } from '../../../../modules/helpers/date'
import { severities } from '../../../../modules/smartdoc/symptom_pattern'
import symptomTokens from '../../../../design_token/variable/symptom.json'
import ComponentLoading from '../../../../atoms/loading'
import { symptom_modal } from '../../../../organisms/manage_symptom'

const max_shown = 6
const names = Object.fromEntries(symptomTokens.map(dt => [dt.key, dt.name]))
const getTimeText = (val) => parseUTCDatetime(val).toLocaleString('en-US', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hour12: false })

export default function GetSymptomDiary({doc, onopen}) {
    //Initial variable
    const { symptoms } = doc.sources
    const [isAll, setIsAll] = useState(false)
    const sorted = [...symptoms.rows].sort((a, b) => parseUTCDatetime(b.started_at) - parseUTCDatetime(a.started_at))

    const getContent = () => {
        if(symptoms.status === 'loading') return <ComponentLoading type='picks'/>
        if(symptoms.status === 'error') return <p className='mb-0'>We couldn't load your symptoms. <button type='button' className='btn btn-link p-0 align-baseline' onClick={symptoms.refresh}>Try again</button></p>
        if(sorted.length === 0) return <p className='mb-0'>No symptom in the last {doc.today - doc.first_day + 1} days. When you feel something, log it here with the time it started. After 3 times, SmartDoc looks for the food that often comes before it.</p>

        return (
            <>
                <ul className='haid-history symptom-list'>
                    {
                        sorted.slice(0, isAll ? undefined : max_shown).map(dt => (
                            <li key={dt.id}>
                                <button type='button' {...symptom_modal} onClick={() => onopen(dt)} title='Edit this symptom'>
                                    <span className='haid-history-head'><b>{names[dt.symptom] ?? dt.symptom}</b><span className='level-chip'>{severities.find(item => item.key === Number(dt.severity))?.name}</span></span>
                                    <span>{getTimeText(dt.started_at)}</span>
                                    {dt.note && <span className='haid-note'>{dt.note}</span>}
                                </button>
                            </li>
                        ))
                    }
                </ul>
                {sorted.length > max_shown && <button type='button' className='btn btn-link p-0 mt-2' onClick={() => setIsAll(prev => !prev)}>{isAll ? 'Show less' : `Show all ${sorted.length}`}</button>}
            </>
        )
    }

    return (
        <section className='card-box' id='symptom-diary'>
            <div className='smart-head'>
                <div>
                    <h2 className='card-title'>Symptom diary</h2>
                    <p className='card-caption'>The last {doc.today - doc.first_day + 1} days, the newest first. Tap one to change it.</p>
                </div>
                <button type='button' className='btn btn-primary' {...symptom_modal} onClick={() => onopen()}><FontAwesomeIcon icon={faPlus}/> Log a symptom</button>
            </div>
            {getContent()}
        </section>
    )
}

"use client"
import React from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFileMedical, faPlus } from '@fortawesome/free-solid-svg-icons'
import ComponentCycleAlert from '../../../../molecules/cycle_alert'
import ComponentLoading from '../../../../atoms/loading'
import { symptom_modal } from '../../../../organisms/manage_symptom'

export default function GetBriefing({doc, onadd}) {
    const { body, sources, briefing } = doc
    const parts = [
        { name: 'body info', data: body }, { name: 'meals', data: sources.meals }, { name: 'schedule', data: sources.schedule }, { name: 'symptoms', data: sources.symptoms }
    ]
    const is_loading = parts.some(dt => dt.data.status === 'loading')
    const failed = parts.filter(dt => dt.data.status === 'error')
    const is_ready = (data) => data.status === 'ready'
    // The patterns are on their own page, and not all of them are in the 3 items
    const total_pattern = doc.patterns.filter(dt => dt.suspects.length > 0 || dt.links.length > 0 || dt.phase).length
    const has_body = Object.keys(body.readings).length > 0

    // What is not there yet. A part that failed to load is not the same as an empty one
    const missing = [
        is_ready(body) && !has_body && <a className='level-chip' href='/medstory/mybody' key='body'>Add body numbers</a>,
        is_ready(sources.meals) && sources.meals.rows.length === 0 && <a className='level-chip' href='/add_consume' key='meal'>Add a meal</a>,
        is_ready(sources.schedule) && sources.schedule.rows.length === 0 && <a className='level-chip' href='/schedule' key='schedule'>Plan your meals</a>,
        is_ready(sources.symptoms) && sources.symptoms.rows.length === 0 && <button type='button' className='level-chip' key='symptom' {...symptom_modal} onClick={onadd}>Log a symptom</button>,
        is_ready(body) && body.gender === 'female' && !body.haid.summary && <a className='level-chip' href='/medstory/haid' key='haid'>Add your haid</a>
    ].filter(Boolean)

    const getContent = () => {
        if(is_loading) return <ComponentLoading type='picks'/>

        return (
            <>
                {
                    failed.length > 0 &&
                        <p className='smart-notice' role='alert'>We couldn't load your {failed.map(dt => dt.name).join(', ')}, so this is not complete. <button type='button' className='btn btn-link p-0 align-baseline' onClick={() => failed.forEach(dt => dt.data.refresh())}>Try again</button></p>
                }
                <ComponentCycleAlert alerts={briefing.items}/>
                {briefing.items.length === 0 && failed.length === 0 && <p>{has_body ? 'Nothing in your data needs attention now. Keep logging, and test your numbers again when your doctor asks for it.' : 'Nothing stands out yet. SmartDoc needs your data first.'}</p>}
                {briefing.more > 0 && <p className='card-caption'>{briefing.more === 1 ? 'There is 1 more' : `There are ${briefing.more} more`} in the parts below{total_pattern > 0 && ' or in your symptoms'}.</p>}
                {total_pattern > 0 && <p className='card-caption mb-2'>SmartDoc found something behind {total_pattern} of your symptoms. <a href='/medstory/symptom'>See your symptoms</a></p>}
                {
                    missing.length > 0 &&
                        <div className='smart-missing'>
                            <span>SmartDoc can tell you more with this:</span>
                            {missing}
                        </div>
                }
            </>
        )
    }

    return (
        <section className='card-box cycle-body' id='briefing'>
            <div className='smart-head'>
                <div>
                    <h2 className='card-title'>What matters now</h2>
                    <p className='card-caption'>The most important things first, 3 at most.</p>
                </div>
                <div className='smart-actions'>
                    <a className='btn btn-light' href='/document/health'><FontAwesomeIcon icon={faFileMedical}/> Doctor report</a>
                    <button type='button' className='btn btn-primary' {...symptom_modal} onClick={onadd}><FontAwesomeIcon icon={faPlus}/> Log a symptom</button>
                </div>
            </div>
            <div aria-live='polite'>{getContent()}</div>
        </section>
    )
}

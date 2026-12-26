"use client"
import React from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus } from '@fortawesome/free-solid-svg-icons'
import { getDayText, getToday, toDate } from '../../../../modules/helpers/haid'
import haidPhaseTokens from '../../../../design_token/variable/haid_phase'
import ComponentPhaseRing from '../../../../molecules/phase_ring'

const getDateText = (day) => new Date(`${toDate(day)}T00:00`).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })

// The cycle of today as a donut, next to its numbers
export default function GetHaidNow({summary, modal, onadd, onedit}) {
    const { latest, current, late, next_haid, is_stale, average_cycle, average_period, total_cycle, today } = summary
    const is_open = !latest.item.end_date && current && today - latest.start < 15

    return (
        <section className='card-box haid-now' aria-label='Your phase now'>
            <div className='haid-now-body'>
                <ComponentPhaseRing cycle={latest} day={current?.day}>
                    {
                        current ?
                            <>
                                <span>Day</span>
                                <b>{current.day}</b>
                                {current.day <= latest.length && <span>of {latest.length}</span>}
                            </>
                        :
                            <b>-</b>
                    }
                </ComponentPhaseRing>
                <div>
                    <h2 id='current-phase-holder'>{current ? haidPhaseTokens[current.name].name : 'No recent haid'}</h2>
                    {current && <p>{late > 0 ? `${getDayText(late)} late` : today === next_haid ? 'Haid due today' : `Haid in ${getDayText(next_haid - today)}`}</p>}
                    <dl className='haid-stats'>
                        <div><dt>Average cycle</dt><dd>{getDayText(average_cycle)}</dd></div>
                        <div><dt>Average haid</dt><dd>{getDayText(average_period)}</dd></div>
                        <div><dt>Next haid</dt><dd>{is_stale ? '-' : getDateText(next_haid)}</dd></div>
                    </dl>
                </div>
            </div>
            {is_stale && <p className='card-caption'>Your last haid here started {getDayText(today - latest.start)} ago. Add the latest one to see your phase again.</p>}
            {total_cycle === 0 && <p className='card-caption'>Your own average starts after your second haid. Until then we use a 28 day cycle.</p>}
            <div className='haid-action'>
                {is_open && <button type='button' className='btn btn-light' {...modal} onClick={() => onedit({ ...latest.item, end_date: getToday() })}>Haid ended</button>}
                <button type='button' className='btn btn-primary' {...modal} onClick={() => onadd()}><FontAwesomeIcon icon={faPlus}/> Add haid</button>
            </div>
        </section>
    )
}

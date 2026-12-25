"use client"
import React, { useState } from 'react'
import ComponentPhaseBar from '../../../../molecules/phase_bar'

const total_short = 4
const getDateText = (val) => new Date(`${val.slice(0, 10)}T00:00`).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })

export default function GetHaidHistory({summary, modal, onedit}) {
    //Initial variable
    const [isAll, setIsAll] = useState(false)
    const cycles = [...summary.cycles].reverse()

    return (
        <section className='card-box'>
            <h2 className='card-title'>Your cycles</h2>
            <p className='card-caption'>Tap one to change its dates or set its phases yourself.</p>
            <div className='haid-history' id='haid-history-holder'>
                {
                    cycles.slice(0, isAll ? cycles.length : total_short).map(cycle => (
                        <button key={cycle.item.id} {...modal} onClick={() => onedit(cycle.item)}>
                            <span className='haid-history-head'>
                                <b>{getDateText(cycle.item.start_date)}</b>
                                <span className={`level-chip${cycle.is_manual ? ' is-warning' : ''}`}>{cycle.is_manual ? 'Manual' : 'Automatic'}</span>
                            </span>
                            <ComponentPhaseBar phases={cycle.phases}/>
                            <span>{cycle.item.end_date ? `${cycle.period} day haid` : 'No end date yet'}, {cycle.is_fixed ? `${cycle.length} day cycle` : `about ${cycle.length} day cycle`}</span>
                            {cycle.item.note && <span className='haid-note'>{cycle.item.note}</span>}
                        </button>
                    ))
                }
            </div>
            {cycles.length > total_short && <button className='btn btn-light w-100 mt-3' onClick={() => setIsAll(!isAll)}>{isAll ? 'Show less' : `Show all ${cycles.length}`}</button>}
        </section>
    )
}

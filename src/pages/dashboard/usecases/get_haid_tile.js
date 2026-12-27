"use client"
import React from 'react'
import haidPhaseTokens from '../../../design_token/variable/haid_phase'
import { getDayText } from '../../../modules/helpers/haid'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCalendarDay } from '@fortawesome/free-solid-svg-icons'

const getNextText = ({ late, next_haid, today, is_stale }) => 
    is_stale ? 'Add your latest haid' : late > 0 ? `${getDayText(late)} late` : today === next_haid ? 'Haid due today' : `Haid in ${getDayText(next_haid - today)}`

// Only for a user with a haid, or one who can add it. See hasHaidTile
export default function GetHaidTile({haid}) {
    const { summary, status } = haid
    const current = summary?.current

    return (
        <a className={`card-box stat-tile haid-tile ${current ? `is-${current.name}` : ''}`} id='haid-tile' href='/medstory/haid'>
            <span className='card-icon'><FontAwesomeIcon icon={faCalendarDay}/></span>
            <h2 className='card-title'>{current ? haidPhaseTokens[current.name].name : 'Haid'}</h2>
            <p className='card-caption'>{status === 'error' ? "We couldn't load it" : summary ? getNextText(summary) : 'Not recorded yet'}</p>
            <p className='card-value'>{current ? <><small>Day</small> {current.day}</> : '-'}</p>
        </a>
    )
}

export const hasHaidTile = ({ gender, haid }) => Boolean(haid.summary) || gender === 'female'

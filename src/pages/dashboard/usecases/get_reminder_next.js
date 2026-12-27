"use client"
import React from 'react'
import { fetchRows } from '../../../modules/body/fetch_data'
import { getReminders } from '../../../modules/dashboard/summary'
import useRows from '../../../modules/helpers/use_rows'
import ComponentLoading from '../../../atoms/loading'

const max_shown = 3
const load = (token) => fetchRows('/reminder', token)

export default function GetReminderNext({today}) {
    //Initial variable
    const { status, rows, refresh } = useRows(load)
    const items = getReminders(rows, today)

    if(status === 'loading') return <ComponentLoading type='lines'/>

    const getContent = () => {
        if(status === 'error') return <p className='mb-0'>We couldn't load your reminders. <button type='button' className='btn btn-link p-0 align-baseline' onClick={refresh}>Try again</button></p>
        if(items.length === 0) return <p className='mb-0'>No reminder is turned on. Turn one on to get a message on Telegram, LINE, or your phone.</p>
        return (
            <>
                <ul className='today-workout reminder-next'>{items.slice(0, max_shown).map(dt => <li key={dt.id}><b>{dt.name}</b><span className='card-caption'>{dt.text}</span></li>)}</ul>
                {items.length > max_shown && <p className='card-caption mt-3'>And {items.length - max_shown} more.</p>}
            </>
        )
    }

    return (
        <section className='card-box' id='reminder-next'>
            <div className='card-head'>
                <h2 className='card-title'>Reminders</h2>
                <a className='btn btn-light' href='/medstory/reminder'>See all</a>
            </div>
            {getContent()}
        </section>
    )
}

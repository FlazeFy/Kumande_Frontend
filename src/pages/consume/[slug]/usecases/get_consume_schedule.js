"use client"
import React from 'react'

export default function GetConsumeSchedule({items}) {
    // One schedule can have more than one time
    const times = items.flatMap(dt => [].concat(dt.schedule_time ?? []))

    return (
        <section className='page-panel'>
            <div className='card-head'>
                <h2 className='card-title'>Schedule</h2>
                <a href='/schedule'>{times.length > 0 ? 'Change' : 'Plan it'}</a>
            </div>
            {
                times.length > 0 ?
                    <ul className='consume-rows'>
                        {
                            times.map((dt, idx) => (
                                <li key={idx}>
                                    <div>
                                        <b>{dt.day}</b>
                                        <p className='card-caption'>{dt.category}</p>
                                    </div>
                                    <b>{dt.time}</b>
                                </li>
                            ))
                        }
                    </ul>
                :
                    <p className='consume-empty'>Not planned on any day.</p>
            }
        </section>
    )
}

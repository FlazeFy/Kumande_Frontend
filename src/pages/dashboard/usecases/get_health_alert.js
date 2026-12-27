"use client"
import React from 'react'
import ComponentLoading from '../../../atoms/loading'
import ComponentCycleAlert from '../../../molecules/cycle_alert'

// The links of the briefing with a # are parts of the SmartDoc page
const getHref = (href) => href.startsWith('#') ? '/medstory/smartdoc' : href

// The most serious finding of SmartDoc. The rest stays there
export default function GetHealthAlert({doc}) {
    //Initial variable
    const { body, sources, briefing } = doc
    const parts = [
        { name: 'body info', data: body }, { name: 'meals', data: sources.meals }, { name: 'schedule', data: sources.schedule }, { name: 'symptoms', data: sources.symptoms }
    ]
    const failed = parts.filter(dt => dt.data.status === 'error')
    const more = briefing.items.length - 1 + briefing.more
    const has_body = Object.keys(body.readings).length > 0

    if(parts.some(dt => dt.data.status === 'loading')) return <ComponentLoading type='lines'/>

    return (
        <section className='card-box' id='health-alert'>
            <div className='card-head'>
                <h2 className='card-title'>What matters now</h2>
                <a className='btn btn-light' href='/medstory/smartdoc'>{more > 0 ? `${more} more in SmartDoc` : 'Open SmartDoc'}</a>
            </div>
            <ComponentCycleAlert alerts={briefing.items.slice(0, 1).map(dt => ({ ...dt, action: dt.action && { ...dt.action, href: getHref(dt.action.href) } }))}/>
            {/* Without all the data it is not known if nothing is wrong */}
            {failed.length > 0 && <p className='smart-notice mb-0' role='alert'>We couldn't load your {failed.map(dt => dt.name).join(', ')}, so this is not complete. <button type='button' className='btn btn-link p-0 align-baseline' onClick={() => failed.forEach(dt => dt.data.refresh())}>Try again</button></p>}
            {
                briefing.items.length === 0 && failed.length === 0 &&
                    <p className='mb-0'>{has_body ? 'Nothing in your data needs attention now. Keep logging your meals.' : <>Nothing stands out yet. <a href='/medstory/mybody'>Add your body numbers</a>, and SmartDoc compares them with what you eat.</>}</p>
            }
        </section>
    )
}

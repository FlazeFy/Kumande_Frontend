"use client"
import React from 'react'
import { getLinkText, getNumberTitle } from '../../../../modules/smartdoc/briefing'
import { getDayLabel } from '../../../../modules/helpers/date'
import { getDayText } from '../../../../modules/helpers/haid'
import ComponentPhaseChip from '../../../../atoms/phase_chip'
import ComponentLoading from '../../../../atoms/loading'

const max_food = 6

const getFoods = (foods) => foods.length > 0 && (
    <p className='smart-foods'>
        {foods.slice(0, max_food).map(dt => <span className='level-chip' key={dt.name}>{dt.name} {dt.total}</span>)}
        {foods.length > max_food && <span>and {foods.length - max_food} more</span>}
    </p>
)

export default function GetFoodLink({doc}) {
    const { body, links, notes, sources: { meals } } = doc
    const shown = links.filter(dt => dt.state !== 'no_food')
    const others = links.filter(dt => dt.state === 'no_food')

    const getCount = (link) => {
        const { state, worse, better, total, logged, needed, days, previous, trend } = link
        if(state === 'old') return <p>This test is too old to look back at the meals before it. A new test can show more.</p>
        if(state === 'few') return <p>You logged meals on {logged} of the {getDayText(days)} before this test. SmartDoc needs at least {needed} to say something about your food.</p>

        // The first sentence already has the number of meals that help
        const is_said = trend === 'low' && worse.total === 0

        return (
            <>
                <p>{getLinkText(link)}</p>
                {getFoods(worse.foods)}
                {worse.reasons.length > 0 && <ul>{worse.reasons.map(text => <li key={text}>{text}</li>)}</ul>}
                {better.has_rule && <p>{!is_said && <b>{better.total} of {total} {total === 1 ? 'meal has' : 'meals have'} food that helps. </b>}{better.reasons.join(' ')}</p>}
                {getFoods(better.foods)}
                {
                    previous && 
                        <p>
                            Your test before it, on {getDayLabel(previous.day)}, was {previous.reading.text}
                            {previous.count && worse.total + previous.count.worse.total > 0 && `, with ${previous.count.worse.total} of ${previous.count.total} meals that can ${trend === 'high' ? 'raise' : 'lower'} it`}.
                        </p>
                }
            </>
        )
    }

    const getContent = () => {
        if(body.status === 'loading' || meals.status === 'loading') return <ComponentLoading type='picks'/>
        if(body.status === 'error') return <p className='mb-0'>We couldn't load your body info. <button type='button' className='btn btn-link p-0 align-baseline' onClick={body.refresh}>Try again</button></p>
        if(meals.status === 'error') return <p className='mb-0'>We couldn't load your meals. <button type='button' className='btn btn-link p-0 align-baseline' onClick={meals.refresh}>Try again</button></p>
        if(Object.keys(body.readings).length === 0) return <p className='mb-0'>Add your body numbers first, then SmartDoc looks at what you ate before the test. <a href='/medstory/mybody'>Open My Body Info</a></p>
        if(links.length === 0) return <p className='mb-0'>All your numbers are in the normal range, so there is nothing to explain.</p>

        return (
            <>
                {
                    shown.length > 0 &&
                        <div className='smart-links'>
                            {
                                shown.map(link => (
                                    <article key={link.key} data-metric={link.key}>
                                        <h3>{getNumberTitle(link.reading)}</h3>
                                        {link.day !== null && <p className='card-caption'>Tested on {getDayLabel(link.day, { day: 'numeric', month: 'long', year: 'numeric' })} {notes[link.key]?.phase && <ComponentPhaseChip phase={notes[link.key].phase}/>}</p>}
                                        {getCount(link)}
                                        {notes[link.key]?.texts.map(text => <p key={text}>{text}</p>)}
                                    </article>
                                ))
                            }
                        </div>
                }
                {others.length > 0 && <p className='mb-0' id='no-food-holder'>Food is usually not the main reason for {others.map(dt => getNumberTitle(dt.reading)).join('. ')}. Ask a doctor what it means for you.</p>}
            </>
        )
    }

    return (
        <section className='card-box' id='food-link'>
            <h2 className='card-title'>Food behind your numbers</h2>
            <p className='card-caption'>What you ate in the days before a test that was not normal. It may be linked, but it is not a proof. The size of a meal is not known.</p>
            {getContent()}
        </section>
    )
}

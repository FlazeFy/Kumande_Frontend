"use client"
import React from 'react'
import { getDayLabel } from '../../../../modules/helpers/date'
import { getDayPhase } from '../../../../modules/helpers/haid'
import haidPhaseTokens from '../../../../design_token/variable/haid_phase'
import { body_levels } from '../../../../molecules/body_check'
import ComponentPhaseChip from '../../../../atoms/phase_chip'
import ComponentLoading from '../../../../atoms/loading'

const getDayName = (day, today) => day === today ? 'Today' : day === today + 1 ? 'Tomorrow' : getDayLabel(day, { weekday: 'long' })

export default function GetPlan({doc}) {
    const { body, today, plan, sources: { schedule } } = doc
    const { summary } = body.haid
    const is_empty = plan.length > 0 && plan.every(dt => dt.meals.every(meal => ['empty', 'unknown'].includes(meal.level)))

    const getMeal = ({ key, name, slug, category, time, level, result, tips, swaps }) => {
        const { label, tone } = body_levels[level]
        const is_bad = level === 'prohibited' || level === 'warning'

        return (
            <li key={key} className={`is-${is_bad ? tone : 'neutral'}`} data-level={level}>
                <p><span className={`level-chip is-${tone}`}>{label}</span> <b>{slug ? <a href={`/consume/${slug}`}>{name}</a> : name}</b> <span>{category}, {time.slice(0, 5)}</span></p>
                {is_bad && result.reasons.filter(dt => dt.level !== 'safe').map(dt => <p key={dt.title}><b>{dt.title}.</b> {dt.text}</p>)}
                {is_bad && swaps.length > 0 && <p className='smart-swap'>Swap {result.name} for {swaps.map(swap => <span className='level-chip is-good' key={swap}>{swap}</span>)}</p>}
                {is_bad && swaps.length === 0 && <p>Pick another meal for this day, or have it without the part that doesn't fit.</p>}
                {tips.map(dt => <p key={dt.trait}><b>{dt.title}.</b> Go easy on it, because of your {haidPhaseTokens[result.phase.name].name.toLowerCase()} phase that day. {dt.reason}</p>)}
            </li>
        )
    }

    const getContent = () => {
        if(schedule.status === 'loading' || body.status === 'loading') return <ComponentLoading type='text'/>
        if(schedule.status === 'error') return <p className='mb-0'>We couldn't load your schedule. <button type='button' className='btn btn-link p-0 align-baseline' onClick={schedule.refresh}>Try again</button></p>
        if(body.status === 'error') return <p className='mb-0'>We couldn't load your body info, so your planned meals are not checked. <button type='button' className='btn btn-link p-0 align-baseline' onClick={body.refresh}>Try again</button></p>
        if(plan.length === 0) return <p className='mb-0'>You have no planned meal left this week. Plan one, and SmartDoc checks it before you eat it. <a href='/schedule'>Open Schedule</a></p>

        return (
            <>
                {is_empty && <p>Add at least one body number to check these meals. <a href='/medstory/mybody'>Open My Body Info</a></p>}
                <ol className='smart-plan'>
                    {
                        plan.map(({ day, meals }) => {
                            const phase = summary && getDayPhase(summary, day)

                            return (
                                <li key={day}>
                                    <div className='smart-day'>
                                        <h3>{getDayName(day, today)}</h3>
                                        <span>{getDayLabel(day)}</span>
                                        {phase && <ComponentPhaseChip phase={phase}/>}
                                    </div>
                                    <ul>{meals.map(getMeal)}</ul>
                                </li>
                            )
                        })
                    }
                </ol>
                <a className='btn btn-light' href='/schedule'>Change my schedule</a>
            </>
        )
    }

    return (
        <section className='card-box' id='plan'>
            <h2 className='card-title'>Next 7 days</h2>
            <p className='card-caption'>Your planned meals, checked with your numbers, allergies, and the haid phase of that day.</p>
            {getContent()}
        </section>
    )
}

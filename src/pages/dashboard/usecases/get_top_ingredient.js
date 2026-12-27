"use client"
import React from 'react'
import { getTopIngredients } from '../../../modules/dashboard/summary'
import ComponentLoading from '../../../atoms/loading'
import { body_levels } from '../../../molecules/body_check'

export default function GetTopIngredient({doc}) {
    //Initial variable
    const { body, today, sources } = doc
    const { status, refresh } = sources.meals
    const rows = getTopIngredients(doc.meals, today)

    if(status === 'loading' || body.status === 'loading') return <ComponentLoading type='lines'/>

    // Only what speaks against it, like in today's meals
    const getLevel = (name) => {
        const level = body.status === 'ready' ? body.check(name).level : null
        return ['prohibited', 'warning'].includes(level) ? body_levels[level] : null
    }

    const getContent = () => {
        if(status === 'error') return <p className='mb-0 mt-2'>We couldn't load your meals. <button type='button' className='btn btn-link p-0 align-baseline' onClick={refresh}>Try again</button></p>
        if(rows.length === 0) return <p className='mb-0 mt-2'>Add some meals with their main ingredient to see this.</p>
        return (
            <ul className='top-ingredient'>
                {
                    rows.map(({ name, total, share }) => {
                        const level = getLevel(name)

                        return (
                            <li key={name}>
                                <p><b>{name}</b>{level && <span className={`level-chip is-${level.tone}`}>{level.label}</span>}<span>{total} {total === 1 ? 'meal' : 'meals'}</span></p>
                                <span className='top-bar' aria-hidden='true'><i style={{ width: `${share}%` }}/></span>
                            </li>
                        )
                    })
                }
            </ul>
        )
    }

    return (
        <section className='card-box' id='top-ingredient'>
            <h2 className='card-title'>What you eat most</h2>
            <p className='card-caption'>In your meals of the last 30 days</p>
            {getContent()}
        </section>
    )
}

"use client"
import React from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBowlRice, faPlus } from '@fortawesome/free-solid-svg-icons'
import { getCalorie, getDayMeals } from '../../../modules/dashboard/summary'
import { getConsumeTimeCategory } from '../../../modules/helpers/converter'
import ComponentLoading from '../../../atoms/loading'
import { body_levels } from '../../../molecules/body_check'
import { type_icon } from '../../../organisms/container_consume'

const getClock = (date) => date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

export default function GetTodayMeals({doc}) {
    //Initial variable
    const { body, today, sources } = doc
    const { status, refresh } = sources.meals
    const meals = getDayMeals(doc.meals, today)
    const price = meals.reduce((sum, dt) => sum + (dt.price ?? 0), 0)

    if(status === 'loading' || body.status === 'loading') return <ComponentLoading type='meals'/>

    // Only what speaks against it is shown. "Safe" for every row would hide it
    const getResult = (meal) => {
        if(body.status !== 'ready' || meal.ingredients.length === 0) return null
        const result = body.check(meal.ingredients[0].name, meal.name, meal.day)
        return ['prohibited', 'warning'].includes(result.level) ? result : null
    }

    const getContent = () => {
        if(status === 'error') return <p className='mb-0'>We couldn't load your meals. <button type='button' className='btn btn-link p-0 align-baseline' onClick={refresh}>Try again</button></p>
        if(meals.length === 0) return <p className='mb-0'>Nothing yet. Add your first meal, and see here if it fits your body info.</p>
        return (
            <>
                <ul className='meal-rows today-meals'>
                    {
                        meals.map(meal => {
                            const result = getResult(meal)
                            const date = new Date(meal.time)

                            return (
                                <li key={meal.id}>
                                    <a href={`/consume/${meal.slug}`}>
                                        <span className='card-icon'><FontAwesomeIcon icon={type_icon[meal.type] ?? faBowlRice}/></span>
                                        <span className='today-meal-text'>
                                            <span className='meal-name'>{meal.name}</span>
                                            <span className='card-caption'>{getConsumeTimeCategory(date)}, {getClock(date)}</span>
                                            {result && <span className='today-meal-check'><span className={`level-chip is-${body_levels[result.level].tone}`}>{body_levels[result.level].label}</span> <small>{result.reasons[0].title}</small></span>}
                                        </span>
                                        <span className='today-meal-number'>
                                            <b>{meal.calorie.toLocaleString('en-US')} Cal</b>
                                            {meal.price > 0 && <small>Rp. {meal.price.toLocaleString('en-US')}</small>}
                                        </span>
                                    </a>
                                </li>
                            )
                        })
                    }
                </ul>
                {body.status === 'error' && <p className='card-caption mt-3'>We couldn't load your body info, so these meals are not checked. <button type='button' className='btn btn-link p-0 align-baseline' onClick={body.refresh}>Try again</button></p>}
            </>
        )
    }

    return (
        <section className='card-box' id='today-meals'>
            <div className='card-head'>
                <div>
                    <h2 className='card-title'>Today's meals</h2>
                    {meals.length > 0 && <p className='card-caption'>{meals.length} {meals.length === 1 ? 'meal' : 'meals'}, {getCalorie(meals).toLocaleString('en-US')} Cal{price > 0 && `, Rp. ${price.toLocaleString('en-US')}`}</p>}
                </div>
                <a className='btn btn-light' href='/add_consume'><FontAwesomeIcon icon={faPlus}/> Add</a>
            </div>
            {getContent()}
        </section>
    )
}

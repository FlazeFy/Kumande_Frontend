"use client"
import React, { useEffect, useMemo, useState } from 'react'
import { getLocal } from '../../../../modules/storages/local'
import { getListData, getSingleData } from '../../../../modules/helpers/converter'
import useBodyCheck from '../../../../modules/body/use_body_check'
import ComponentBodyCheck, { body_levels, ComponentBodyReason } from '../../../../molecules/body_check'
import InputIngredient from '../../../../molecules/input_ingredient'
import ComponentLoading from '../../../../atoms/loading'
import ComponentTextMessageNoData from '../../../../atoms/text_message_no_data'

const max_meal_name = 3

// The same ingredient can have another answer in another meal, because allergies are searched in the name of the meal too
const groupMeals = (meals, check) => {
    const groups = new Map()

    meals.forEach(meal => {
        const main_ing = getSingleData(meal.consume_detail)?.main_ing
        if(!main_ing) return

        const result = check(main_ing, meal.consume_name)
        const key = JSON.stringify([result.name.toLowerCase(), result.level, result.reasons])
        const group = groups.get(key) ?? { key, result, names: [] }
        if(!group.names.includes(meal.consume_name)) group.names.push(meal.consume_name)
        groups.set(key, group)
    })

    return [...groups.values()]
}

export default function GetIngredientCheck() {
    //Initial variable
    const token = getLocal("token_key")
    const body = useBodyCheck()
    const [name, setName] = useState('')
    const [meals, setMeals] = useState(null)
    const [isFailed, setIsFailed] = useState(false)

    useEffect(() => {
        fetch(`${process.env.GATSBY_API_URL}/api/v1/consume/limit/100/order/DESC/favorite/all/type/all/provide/all/calorie/all?page=1`, {
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => {
            // Nothing eaten yet is a 404
            if(!res.ok && res.status !== 404) throw new Error(`consume answered ${res.status}`)
            return res.json()
        })
        .then(result => setMeals(getListData(result.data) ?? []))
        .catch(() => {
            setMeals([])
            setIsFailed(true)
        })
    }, [token])

    const groups = useMemo(() => meals && body.status === 'ready' ? groupMeals(meals, body.check) : [], [meals, body.status, body.check])
    const is_checked = groups.some(dt => dt.result.level !== 'empty')

    const getMeals = () => {
        if(!meals || body.status === 'loading') return <ComponentLoading type='chips'/>
        // The field above already explains it
        if(body.status === 'error') return <p className='card-caption'>We couldn't load your body info. <button type='button' className='btn btn-link p-0 align-baseline' onClick={body.refresh}>Try again</button></p>
        if(isFailed) return <p className='card-caption'>We couldn't load your meals. Reload the page to try again.</p>
        if(groups.length === 0) return <ComponentTextMessageNoData is_with_image={false} message='No meal with a main ingredient yet'/>
        if(!is_checked) return <p className='card-caption'>Add at least one body number to see which of your meals to watch.</p>

        return ['prohibited', 'warning', 'safe', 'unknown'].map(level => {
            const items = groups.filter(dt => dt.result.level === level)

            return items.length > 0 && (
                <details className='body-group' key={level} open={level === 'prohibited' || level === 'warning'} data-level={level}>
                    <summary>{body_levels[level].label} ({items.length})</summary>
                    <div className='body-group-grid'>
                        {
                            items.map(({ key, result, names }) => (
                                <article className={`body-check is-${body_levels[level].tone || 'neutral'}`} key={key}>
                                    <h3>{result.name}</h3>
                                    <p>From {names.slice(0, max_meal_name).join(', ')}{names.length > max_meal_name && ` and ${names.length - max_meal_name} more`}</p>
                                    <ComponentBodyReason result={result}/>
                                </article>
                            ))
                        }
                    </div>
                </details>
            )
        })
    }

    return (
        <section className='mt-5'>
            <h2 className='card-title'>Ingredients and Your Body</h2>
            <p className='card-caption mb-3'>Type an ingredient to see if it fits your latest numbers. Only a guide, so ask your doctor first.</p>
            <div className='body-search'>
                <InputIngredient id='body-ingredient-input' value={name} body={body} onchange={setName}/>
                <ComponentBodyCheck body={body} name={name} is_body_page/>
            </div>
            <h3 className='card-title mt-4'>From Your Last 100 Meals</h3>
            {getMeals()}
        </section>
    )
}

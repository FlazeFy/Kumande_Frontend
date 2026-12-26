"use client"
import React, { useEffect, useState } from 'react'
import { getLocal } from '../../../modules/storages/local'
import { convertDatetime } from '../../../modules/helpers/converter'
import { getMealSlices, getSum } from '../../../modules/helpers/meal_slices'
import { fetchData } from '../../../modules/body/fetch_data'
import ComponentDonut from '../../../molecules/donut'
import ComponentLoading from '../../../atoms/loading'
import GetListStarted from './get_list_started'

// The API answers with its own page size
const page_limit = 20
const max_slice = 4

const getAverage = (rows) => rows.length > 0 ? Math.round(getSum(rows) / rows.length).toLocaleString() : null

export default function GetListDashboard() {
    //Initial variable
    const [error, setError] = useState(false)
    const [items, setItems] = useState(null)
    const [page, setPage] = useState(1)
    const [maxPage, setMaxPage] = useState(1)
    const [attempt, setAttempt] = useState(0)
    const token = getLocal("token_key")

    useEffect(() => {
        // The answer of a page that is no longer open must not replace this one
        let is_active = true
        setError(false)

        fetchData(`/list/limit/${page_limit}/order/desc?page=${page}`, token)
            .then(result => {
                if(!is_active) return
                setItems(result?.data ?? [])
                setMaxPage(result?.last_page ?? 1)
            })
            .catch(() => is_active && setError(true))

        return () => {
            is_active = false
        }
    }, [page, attempt, token])

    const handlePage = (val) => {
        setItems(null)
        setPage(val)
    }

    const getCard = (dt) => {
        const meals = dt.consume ?? []
        const calories = meals.map(row => ({ name: row.consume_name, value: Number(row.calorie) || 0 })).filter(row => row.value > 0)
        // A meal without a payment has no price, so it doesn't pull the average down
        const prices = meals.map(row => ({ value: Number(row.average_price) || 0 })).filter(row => row.value > 0)
        const total = getSum(calories)
        const avg_price = getAverage(prices)

        return (
            <article className='card-box list-card' key={dt.id}>
                <div>
                    <h2 className='card-title'><a className='stretched-link' href={`/list/${dt.id}`}>{dt.list_name}</a></h2>
                    <p className='card-caption'>{meals.length === 0 ? 'No meal yet' : `${meals.length} meal${meals.length > 1 ? 's' : ''}`}, created at {convertDatetime(dt.created_at, 'calendar').slice(0, 10)}</p>
                    {dt.list_desc && <p className='list-desc' title={dt.list_desc}>{dt.list_desc}</p>}
                </div>
                <div className='list-share'>
                    <ComponentDonut slices={getMealSlices(calories, max_slice).map(slice => ({ ...slice, title: `${slice.name}, ${slice.value.toLocaleString()} Cal` }))} label={`Total ${total.toLocaleString()} Cal`}>
                        <b>{total.toLocaleString()}</b>
                        <small>Cal</small>
                    </ComponentDonut>
                    {
                        calories.length > 0 ?
                            <ul className='chart-legend'>
                                {
                                    getMealSlices(calories, max_slice).map((slice, idx) => (
                                        <li key={idx}>
                                            <i style={{background: slice.color}}/>
                                            <span title={slice.name}>{slice.name}</span>
                                            <b>{slice.value.toLocaleString()}</b>
                                        </li>
                                    ))
                                }
                            </ul>
                        :
                            <p className='mb-0'>{meals.length === 0 ? 'Open the list to add your first meal.' : 'No calorie in these meals yet.'}</p>
                    }
                </div>
                {
                    dt.list_tag?.length > 0 &&
                        <div className='list-tags'>
                            {dt.list_tag.map(tag => <span className='level-chip' key={tag.slug_name}>#{tag.tag_name}</span>)}
                        </div>
                }
                {
                    meals.length > 0 &&
                        <dl className='list-average'>
                            <div>
                                <dt>Average calorie</dt>
                                <dd>{calories.length > 0 ? `${getAverage(calories)} Cal` : 'None'}</dd>
                            </div>
                            <div>
                                <dt>Average price</dt>
                                <dd>{avg_price ? `Rp. ${avg_price}` : 'No price'}</dd>
                            </div>
                        </dl>
                }
            </article>
        )
    }

    if(error){
        return <p className='smart-notice' role='alert'>We couldn't load your lists. <button type='button' className='btn btn-link p-0 align-baseline' onClick={() => setAttempt(attempt + 1)}>Try again</button></p>
    }
    if(!items){
        return <ComponentLoading type="lists"/>
    }
    if(items.length === 0 && page === 1){
        return <GetListStarted/>
    }

    return (
        <>
            <div className='list-grid'>{items.map(getCard)}</div>
            {
                maxPage > 1 &&
                    <nav className='mt-4' aria-label='List pages'>
                        {
                            Array.from({ length: maxPage }, (_, i) => (
                                <button type='button' key={`page_${i}`} onClick={() => handlePage(i + 1)} aria-current={page === i + 1 ? 'page' : undefined} className={page === i + 1 ? 'btn btn-page active' : 'btn btn-page'}>{i + 1}</button>
                            ))
                        }
                    </nav>
            }
        </>
    )
}

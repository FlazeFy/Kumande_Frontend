"use client"
import React, { useEffect, useState } from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus } from "@fortawesome/free-solid-svg-icons"
import { getLocal } from '../../../modules/storages/local'
import { fetchRows } from '../../../modules/body/fetch_data'
import { type_icon } from '../../../organisms/container_consume'

const max_example = 8

export default function GetListStarted() {
    // Initial state variables
    const [meals, setMeals] = useState([])
    const token = getLocal("token_key")

    // Only an example of what can go in a list, so the page also works without it
    useEffect(() => {
        fetchRows('/consume/list/select', token).then(rows => setMeals(rows.slice(0, max_example))).catch(() => null)
    }, [token])

    return (
        <section className='page-panel list-started'>
            <img src='/icons/Confused.png' alt=''/>
            <div>
                <h2>You don't have a list yet</h2>
                <p>Put your favorite food, a diet menu, or cheap lunches together. Then see which meal has the most calories, and which one costs the most.</p>
                {
                    meals.length > 0 &&
                        <>
                            <p className='card-caption'>Meals you can put in it</p>
                            <ul className='list-tags'>
                                {
                                    meals.map(dt => (
                                        <li className='level-chip' key={dt.slug_name}>{type_icon[dt.consume_type] && <FontAwesomeIcon icon={type_icon[dt.consume_type]}/>} {dt.consume_name}</li>
                                    ))
                                }
                            </ul>
                        </>
                }
                <button type='button' className='btn btn-primary' data-bs-toggle="modal" data-bs-target="#addListModal"><FontAwesomeIcon icon={faPlus}/> Make List Now!</button>
            </div>
        </section>
    )
}

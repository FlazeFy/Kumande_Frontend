"use client"
import React, { useEffect, useState } from 'react'

// Modules
import { getLocal } from '../../../modules/storages/local'
import { getListData } from '../../../modules/helpers/converter'
import ComponentAlertBox from '../../../molecules/alert_box'
import ComponentLoading from '../../../atoms/loading'

const day_names = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
const categories = ['Breakfast','Lunch','Dinner']

export default function GetMealSchedule() {
    //Initial variable
    const [error, setError] = useState(null)
    const [items, setItems] = useState(null)
    const token = getLocal("token_key")
    const today = new Date()
    const [selectedDay, setSelectedDay] = useState(today.getDay())

    useEffect(() => {
        fetch(`${process.env.GATSBY_API_URL}/api/v1/schedule`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json())
        .then(
            // An empty schedule answers 404 without data
            (result) => setItems(getListData(result.data) ?? []),
            (error) => setError(error)
        )
    }, [token])

    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context="Meal Schedule"/>
    } else if (!items) {
        return <ComponentLoading type="meals"/>
    }

    const getMeal = (day, category) => items.find(dt => dt.day === day_names[day] && dt.time === category)

    return (
        <section className="card-box is-outline" id="time-daily-schedule-holder">
            <div className="card-head">
                <h2 className="card-title">Meal schedule</h2>
                <a className="btn btn-light" href="/schedule">Edit</a>
            </div>
            <div className="day-strip">
                {
                    day_names.map((name, idx) => {
                        const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay() + idx)
                        const total = categories.filter(ct => getMeal(idx, ct)).length

                        return (
                            <button key={name} className={idx === selectedDay ? "is-selected" : ""} aria-pressed={idx === selectedDay} onClick={() => setSelectedDay(idx)}
                                aria-label={`${name} ${date.getDate()}, ${total} meal planned`}>
                                <span>{name}</span>
                                <b>{date.getDate()}</b>
                                <span className="day-dots">{categories.map(ct => <i key={ct} className={getMeal(idx, ct) ? "is-filled" : ""}/>)}</span>
                            </button>
                        )
                    })
                }
            </div>
            <ul className="meal-rows">
                {
                    categories.map(ct => {
                        const meal = getMeal(selectedDay, ct)

                        return (
                            <li key={ct} className="time-section-holder">
                                <img src={`/icons/${ct}.png`} alt=""/>
                                <div>
                                    <p className="card-caption">{ct}</p>
                                    <p className={meal ? "meal-name" : ""}>{meal ? meal.schedule_consume : 'Nothing planned'}</p>
                                </div>
                            </li>
                        )
                    })
                }
            </ul>
        </section>
    )
}

"use client"
import React, { useMemo, useState } from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPrint } from '@fortawesome/free-solid-svg-icons'
import { getLocal } from '../../../../modules/storages/local'
import { getDayLabel } from '../../../../modules/helpers/date'
import { getDayText } from '../../../../modules/helpers/haid'
import { getTrend } from '../../../../modules/smartdoc/food_link'
import { getReport } from '../../../../modules/smartdoc/report'
import useSmartDoc from '../../../../modules/smartdoc/use_smart_doc'
import haidPhaseTokens from '../../../../design_token/variable/haid_phase'
import ComponentLoading from '../../../../atoms/loading'

const parts = [
    { key: 'number', name: 'Body numbers' }, { key: 'symptom', name: 'Symptoms' }, { key: 'cycle', name: 'Haid' }, { key: 'allergy', name: 'Allergies' }, { key: 'food', name: 'Food' }
]
const getDate = (day) => getDayLabel(day, { day: 'numeric', month: 'short', year: 'numeric' })
const getPhaseName = (name) => haidPhaseTokens[name].name.toLowerCase()
const arrows = { high: '↑', low: '↓' }
const not_loaded = 'Could not be loaded when this report was made.'

export default function GetHealthReport() {
    //Initial variable
    const doc = useSmartDoc()
    const { body, sources, today, first_day } = doc
    const [hidden, setHidden] = useState([])
    // Only on this page. It is never saved or sent
    const [name, setName] = useState(getLocal('username_key') ?? '')
    const [note, setNote] = useState('')

    const report = useMemo(() => getReport({
        readings: body.readings, notes: doc.notes, tests: sources.tests.rows, gender: body.gender, summary: body.haid.summary, patterns: doc.patterns, symptoms: sources.symptoms.rows, 
        meals: doc.meals, links: doc.links, today, concerns: doc.briefing.concerns
    }), [doc, body, sources, today])

    const loaded = [
        { name: 'body info and allergies', data: body }, { name: 'haid', data: body.haid }, { name: 'older tests', data: sources.tests }, { name: 'symptoms', data: sources.symptoms }, { name: 'meals', data: sources.meals }
    ]
    const failed = loaded.filter(dt => dt.data.status === 'error')
    const isFailed = (data) => data.status === 'error'
    const isShown = (key) => !hidden.includes(key)
    // The cycle says nothing for a male user, unless there is something saved
    const is_cycle = body.gender !== 'male' || report.cycle

    if(loaded.some(dt => dt.data.status === 'loading')) return <ComponentLoading type='detail'/>

    const toggle = (key) => setHidden(prev => prev.includes(key) ? prev.filter(dt => dt !== key) : [...prev, key])

    const getNumbers = () => {
        if(isFailed(body)) return <p>{not_loaded}</p>
        if(report.numbers.length === 0) return <p>No body number saved.</p>

        return (
            <>
                {/* Scrolls on a small screen, so it can be reached with the keyboard too */}
                {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
                <div className='report-scroll' role='region' aria-label='Body numbers' tabIndex='0'>
                    <table>
                        <thead><tr><th scope='col'>Test</th><th scope='col'>Latest</th><th scope='col'>Result</th><th scope='col'>Normal</th><th scope='col'>Before, newest first</th></tr></thead>
                        {
                            report.numbers.map(({ name, rows }) => (
                                <tbody key={name}>
                                    <tr><th colSpan='5' scope='rowgroup'>{name}</th></tr>
                                    {
                                        rows.map(({ key, reading, day, phase, is_normal, older }) => (
                                            <tr key={key} data-metric={key}>
                                                <td>{reading.metric.name}{reading.metric.hint && ` (${reading.metric.hint})`}</td>
                                                <td><b>{reading.text}</b><small>{day !== null ? getDate(day) : 'Date unknown'}{phase && isShown('cycle') && `, ${getPhaseName(phase.name)}`}</small></td>
                                                <td>{is_normal ? reading.status : <b>{arrows[getTrend(reading.status)]} {reading.status}</b>}</td>
                                                <td>{reading.normal.replace(/^(Normal|Healthy) /, '')}</td>
                                                <td>{older.length === 0 ? '-' : older.map(dt => <span className='report-older' key={dt.day}>{dt.reading.value} <small>{getDate(dt.day)}</small></span>)}</td>
                                            </tr>
                                        ))
                                    }
                                </tbody>
                            ))
                        }
                    </table>
                </div>
                {isFailed(sources.tests) && <p>Older tests: {not_loaded.toLowerCase()}</p>}
            </>
        )
    }

    const getSymptoms = () => {
        if(isFailed(sources.symptoms)) return <p>{not_loaded}</p>
        if(report.symptoms.length === 0) return <p>No symptom logged since {getDate(first_day)}.</p>

        return (
            <ul>
                {
                    report.symptoms.map(({ key, name, total, worst, last_day, phase, foods, numbers }) => (
                        <li key={key} data-symptom={key}>
                            <b>{name}</b>, {total} {total === 1 ? 'time' : 'times'}, worst {worst?.toLowerCase()}, last on {getDate(last_day)}.
                            {phase && isShown('cycle') && ` ${phase.text} in the ${getPhaseName(phase.name)} phase.`}
                            {isShown('food') && foods.map(text => ` Seen ${text}.`)}
                            {isShown('number') && numbers.length > 0 && ` Together with ${numbers.join(' and ')}.`}
                        </li>
                    ))
                }
            </ul>
        )
    }

    const getCycle = () => {
        if(isFailed(body.haid)) return <p>{not_loaded}</p>
        if(!report.cycle) return <p>No haid saved.</p>

        const { average_cycle, average_period, total_cycle, first_day: start, last_day, late, is_unusual_cycle, is_long_haid } = report.cycle
        return (
            <p>
                {total_cycle > 0 ? `Average cycle ${getDayText(average_cycle)}${is_unusual_cycle ? ' (outside 21 to 35 days)' : ''}, from ${total_cycle} complete ${total_cycle === 1 ? 'cycle' : 'cycles'}. ` : 'Not enough cycles for an average. '}
                Average haid {getDayText(average_period)}{is_long_haid && ' (longer than 7 days)'}. Last haid from {getDate(start)}{last_day !== null ? ` to ${getDate(last_day)}` : ', the last day is not saved'}.
                {late > 0 && ` The next one is ${getDayText(late)} later than expected.`}
            </p>
        )
    }

    const getFood = () => {
        if(isFailed(sources.meals)) return <p>{not_loaded}</p>
        if(!report.eating) return <p>No meal logged since {getDate(first_day)}.</p>

        const { from, days, logged, total, unknown, foods, groups, links } = report.eating
        return (
            <>
                <p>{total} {total === 1 ? 'meal' : 'meals'} on {logged} of the {getDayText(days)} since {getDate(from)}.{unknown > 0 && ` For ${unknown} of them the ingredient is not known.`} Only the main ingredients are known, not the amounts.</p>
                {foods.length > 0 && <p><b>Eaten most:</b> {foods.map(dt => `${dt.name} (${dt.total})`).join(', ')}.</p>}
                {groups.length > 0 && <p><b>Kind of food:</b> {groups.map(dt => `${dt.name.charAt(0).toLowerCase()}${dt.name.slice(1)} in ${dt.share}%`).join('; ')} of the meals.</p>}
                {isShown('number') && links.length > 0 && <ul>{links.map(dt => <li key={dt.title}><b>{dt.title}:</b> {dt.text}</li>)}</ul>}
            </>
        )
    }

    const getAllergy = () => {
        if(isFailed(body)) return <p>{not_loaded}</p>
        return <p>{body.allergies.length > 0 ? `${body.allergies.join(', ')}.` : 'None saved in Kumande.'}</p>
    }

    const contents = { number: getNumbers, symptom: getSymptoms, cycle: getCycle, allergy: getAllergy, food: getFood }
    const shown = parts.filter(dt => isShown(dt.key) && (dt.key !== 'cycle' || is_cycle))
    // A concern can come from any part, so it is only shown when nothing is left out
    const concerns = hidden.length === 0 ? report.concerns : []

    return (
        <div className='report-grid'>
            <section className='card-box report-options'>
                <h2 className='card-title'>What to show</h2>
                <fieldset className='ask-parts'>
                    <legend className='visually-hidden'>Parts of the report</legend>
                    {
                        parts.filter(dt => dt.key !== 'cycle' || is_cycle).map(({ key, name }) => (
                            <label className='form-check' key={key}>
                                <input type='checkbox' className='form-check-input' name={key} checked={isShown(key)} onChange={() => toggle(key)}/>
                                <span>{name}</span>
                            </label>
                        ))
                    }
                </fieldset>
                <div className='form-floating'>
                    <input type='text' className='form-control' id='report-name-input' placeholder='Your name' maxLength={75} value={name} onChange={(e) => setName(e.target.value)}/>
                    <label htmlFor='report-name-input'>Name on the report</label>
                </div>
                <div className='form-floating'>
                    <textarea className='form-control' id='report-note-input' placeholder='Your note' maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)}></textarea>
                    <label htmlFor='report-note-input'>Your medicines and questions</label>
                </div>
                {failed.length > 0 && <p className='smart-notice' role='alert'>We couldn't load your {failed.map(dt => dt.name).join(', ')}, so the report is not complete. <button type='button' className='btn btn-link p-0 align-baseline' onClick={() => failed.forEach(dt => dt.data.refresh())}>Try again</button></p>}
                <button type='button' className='btn btn-primary w-100' disabled={shown.length === 0} onClick={() => window.print()}><FontAwesomeIcon icon={faPrint}/> Print or save as PDF</button>
                <p className='card-caption'>The report stays in your browser. What you type here is not saved.</p>
            </section>
            <article className='report' data-bs-theme='light' aria-label='Health report'>
                <header>
                    <h2>Health report</h2>
                    <p>{name.trim() && <><b>{name.trim()}</b>{body.gender && `, ${body.gender}`}. </>}Made on {getDate(today)}. Meals and symptoms since {getDate(first_day)}.</p>
                </header>
                {
                    concerns.length > 0 &&
                        <section>
                            <h3>To talk about first</h3>
                            <ul>{concerns.map(text => <li key={text}>{text}</li>)}</ul>
                        </section>
                }
                {note.trim() && <section><h3>From the patient</h3><p className='report-note'>{note.trim()}</p></section>}
                {shown.map(({ key, name }) => <section key={key} data-part={key}><h3>{name}</h3>{contents[key]()}</section>)}
                <footer>Made by Kumande from what the user logged. The numbers are typed in by the user, so compare them with the report of the lab. A link between food, symptoms, and numbers is only a pattern, not a diagnosis.</footer>
            </article>
        </div>
    )
}

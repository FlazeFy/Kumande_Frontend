"use client"
import React, { useState } from 'react'
import { cleanText } from '../../../modules/ingredient/match_ingredient'
import referenceTokens from '../../../design_token/variable/reference.json'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowUpRightFromSquare } from '@fortawesome/free-solid-svg-icons'

const max_shown = 4
const total = referenceTokens.reduce((sum, dt) => sum + dt.sources.length, 0)

export default function GetReference() {
    //Initial variable
    const [topic, setTopic] = useState(null)
    const [search, setSearch] = useState('')
    const words = cleanText(search).split(' ').filter(Boolean)
    const is_short = topic === null && words.length === 0

    const topics = referenceTokens
        .filter(dt => topic === null || dt.key === topic)
        .map(dt => ({ ...dt, found: dt.sources.filter(({ title, publisher, use }) => {
            const text = cleanText(`${title} ${publisher} ${use} ${dt.name}`)
            return words.every(word => text.includes(word))
        }) }))
        .filter(dt => dt.found.length > 0)
    const total_found = topics.reduce((sum, dt) => sum + dt.found.length, 0)

    return (
        <div className='reference-page'>
            <section className='card-box'>
                <h2 className='card-title'>{total} sources</h2>
                <p className='card-caption'>The rules of Kumande are written from these pages and studies. Their authors didn't make or check Kumande, and it doesn't replace a doctor.</p>
                <div className='form-floating'>
                    <input type='search' className='form-control' id='reference-search' placeholder='Search' autoComplete='off' maxLength={75} value={search} onChange={(e) => setSearch(e.target.value)}/>
                    <label htmlFor='reference-search'>Search, like potassium or WHO</label>
                </div>
                <div className='tag-picker' role='group' aria-label='Topic'>
                    <button type='button' aria-pressed={topic === null} onClick={() => setTopic(null)}>All</button>
                    {referenceTokens.map(({ key, name }) => <button type='button' key={key} aria-pressed={topic === key} onClick={() => setTopic(key)}>{name}</button>)}
                </div>
                <p className='card-caption' role='status'>{words.length === 0 ? '' : total_found === 0 ? 'Nothing found. Try another word or topic.' : `${total_found} found`}</p>
            </section>
            {
                topics.map(({ key, name, text, url, button, note, found }) => (
                    <section className='card-box' key={key} id={`reference-${key}`}>
                        <div className='smart-head'>
                            <div>
                                <h2 className='card-title'>{name}</h2>
                                <p className='card-caption'>{text}</p>
                            </div>
                            <a className='btn btn-light' href={url}>Open {button}</a>
                        </div>
                        <ul className='reference-list'>
                            {
                                found.slice(0, is_short ? max_shown : undefined).map(dt => (
                                    <li key={dt.url}>
                                        <a href={dt.url} target='_blank' rel='noreferrer'>
                                            <span>
                                                <b>{dt.title}</b>
                                                <small>{dt.publisher}</small>
                                                <span className='reference-use'>Used for: {dt.use}</span>
                                            </span>
                                            <FontAwesomeIcon icon={faArrowUpRightFromSquare} size='sm'/>
                                            <span className='visually-hidden'>Opens in a new tab</span>
                                        </a>
                                    </li>
                                ))
                            }
                        </ul>
                        {is_short && found.length > max_shown && <button type='button' className='btn btn-link p-0 mt-3' onClick={() => setTopic(key)} aria-label={`Show all ${found.length} sources of ${name}`}>Show all {found.length}</button>}
                        {note && <p className='card-caption mt-3'>{note}</p>}
                    </section>
                ))
            }
            <section className='card-box'>
                <h2 className='card-title'>What has no source here</h2>
                <p className='card-caption'>Kumande itself marks which ingredient is rich in what, like salt or purines. It is a general label, and not a measured amount. The calories are the ones you fill in, and the patterns in SmartDoc are counted from your own diary.</p>
            </section>
        </div>
    )
}

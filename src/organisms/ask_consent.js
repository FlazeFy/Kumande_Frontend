"use client"
import React, { useState } from 'react'
import { ask_parts } from '../modules/smartdoc/ask_facts'

/**
 * Nothing is sent to the AI before this form. Every box starts empty, because a choice that is already made is not a permission
 *
 * @param {Array} props.parts - What the user shares now, empty when there is no permission yet
 * @param {function} props.getPreview - Gives the facts that would be sent for these parts
 * @param {function} props.onsave - Called with the parts. props.onstop takes the permission back
 */
export default function ComponentAskConsent({parts, getPreview, onsave, onstop, oncancel, isSubmitting, error}) {
    //Initial variable
    const is_allowed = parts.length > 0
    const [selected, setSelected] = useState(parts)
    const [isAgreed, setIsAgreed] = useState(false)
    const preview = getPreview(selected)

    const toggle = (key) => setSelected(prev => prev.includes(key) ? prev.filter(dt => dt !== key) : [...prev, key])
    const handleSubmit = (e) => {
        e.preventDefault()
        // In the order of the list
        onsave(ask_parts.map(dt => dt.key).filter(key => selected.includes(key)))
    }

    return (
        <form className='haid-form ask-consent' onSubmit={handleSubmit}>
            <div>
                <h3>Before you start</h3>
                <ul>
                    <li>The answers are written by <b>Gemini</b>, an AI of <b>Google</b>, a company in the United States. Your question and the parts you pick below are sent to it, and can be processed in any country where Google works.</li>
                    <li>Your name, email, notes, and the names of your meals are never added. Don't type them in a question.</li>
                    <li>Kumande saves your questions, the answers, and the findings behind them in your account, and encrypts them. They stay until you delete them. You can delete one message, or the whole chat.</li>
                    <li>So the AI can follow the conversation, up to 3 answered questions of the last hour are sent again with a new one.</li>
                    <li>Google keeps what is sent for up to 55 days to find misuse, and its staff can read a question that is flagged. It doesn't use it to improve its products. Deleting a message here doesn't delete it there.</li>
                    <li>The AI only explains what SmartDoc found. It can't say what is safe, find an illness, or give advice about medicine, and it can be wrong.</li>
                    <li>You can stop at any time. That also deletes the saved chat. The rest of SmartDoc works the same without it.</li>
                </ul>
            </div>
            <fieldset className='ask-parts'>
                <legend>What do you want to share?</legend>
                {
                    ask_parts.map(({ key, name, text }) => (
                        <label className='form-check' key={key}>
                            <input type='checkbox' className='form-check-input' name={key} checked={selected.includes(key)} onChange={() => toggle(key)}/>
                            <span><b>{name}</b><span className='card-caption'>{text}</span></span>
                        </label>
                    ))
                }
            </fieldset>
            {
                selected.length > 0 &&
                    <details className='ask-facts'>
                        <summary>See exactly what is sent now ({preview.length})</summary>
                        {preview.length > 0 ? <ul>{preview.map(dt => <li key={dt.id}>{dt.text}</li>)}</ul> : <p>There is no data in these parts yet, so only your question is sent.</p>}
                    </details>
            }
            <label className='form-check'>
                <input type='checkbox' className='form-check-input' name='agree' checked={isAgreed} onChange={(e) => setIsAgreed(e.target.checked)}/>
                <span>I'm 18 or older, and I agree that Kumande sends my questions and the health data I picked to Google, and saves the chat in my account.</span>
            </label>
            {error && <p className='haid-error' role='alert'>{error}</p>}
            <div className='ask-actions'>
                <button type='submit' className='btn btn-primary' disabled={selected.length === 0 || !isAgreed || isSubmitting}>{isSubmitting ? 'Saving...' : 'I agree'}</button>
                {is_allowed && <button type='button' className='btn btn-light' disabled={isSubmitting} onClick={oncancel}>Keep it as it is</button>}
                {is_allowed && <button type='button' className='btn btn-link' disabled={isSubmitting} onClick={onstop}>Stop sharing</button>}
            </div>
        </form>
    )
}

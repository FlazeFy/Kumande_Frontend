"use client"
import React, { useCallback, useEffect, useRef, useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { getLocal } from '../modules/storages/local'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPaperPlane } from '@fortawesome/free-solid-svg-icons'
import { fetchData } from '../modules/body/fetch_data'
import { ask_parts, checkFoods, consent_version, getFacts, getSuggestions, getUrgent, max_history, max_question, readAnswer } from '../modules/smartdoc/ask_facts'
import { body_levels } from '../molecules/body_check'
import ComponentLoading from '../atoms/loading'
import ComponentAskConsent from './ask_consent'

const max_wait = 60000

// The rules answer if a food fits the user, also when the AI wrote about it
const getFoodRow = (result) => (
    <li key={result.name} data-food={result.name}>
        <span className={`level-chip is-${body_levels[result.level].tone}`}>{body_levels[result.level].label}</span> <b>{result.name}</b>
        {result.reasons.length > 0 && <span> {result.reasons[0].title}</span>}
    </li>
)

// doc is the result of useSmartDoc. is_refreshing : the findings are loaded again, so nothing can be asked yet
export default function ComponentAskSmartDoc({doc, is_refreshing}) {
    //Initial variable
    const { body, sources, plan, patterns } = doc
    // status is loading, error, missing (the API can't do this), or ready
    const [consent, setConsent] = useState({ status: 'loading', parts: [] })
    const [isEditing, setIsEditing] = useState(false)
    const [chat, setChat] = useState([])
    const [question, setQuestion] = useState('')
    const [urgent, setUrgent] = useState(null)
    const [error, setError] = useState(null)
    const [isSending, setIsSending] = useState(false)
    const chatRef = useRef(null)

    const token = getLocal('token_key')
    const url = `${process.env.GATSBY_API_URL}/api/v1/smartdoc`
    const headers = {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    }
    const loaded = [
        { name: 'body info and allergies', data: body }, { name: 'haid', data: body.haid }, { name: 'meals', data: sources.meals }, { name: 'schedule', data: sources.schedule },
        { name: 'symptoms', data: sources.symptoms }, { name: 'older tests', data: sources.tests }
    ]
    const is_loading = is_refreshing || loaded.some(dt => dt.data.status === 'loading')

    const fetchConsent = useCallback(() => fetchData('/smartdoc/consent', token)
        .then(data => {
            if(!data?.is_available) return setConsent({ status: 'missing', parts: [] })
            // An older text of the form is not a permission for the new one
            const is_allowed = data.is_allowed && data.version === consent_version && Array.isArray(data.parts)
            setConsent({ status: 'ready', parts: is_allowed ? ask_parts.map(dt => dt.key).filter(key => data.parts.includes(key)) : [] })
        })
        .catch(() => setConsent({ status: 'error', parts: [] })), [token])

    useEffect(() => {
        fetchConsent()
    }, [fetchConsent])

    // Next to the page only the conversation scrolls. Start at the newest question, so the answer is read from its top
    useEffect(() => {
        const box = chatRef.current
        const last = box?.querySelector('.ask-chat > li:last-child')
        if(last) box.scrollTop += last.getBoundingClientRect().top - box.getBoundingClientRect().top
    }, [chat])
    useEffect(() => {
        if(isSending && chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight
    }, [isSending])

    const getFactList = (allowed, foods) => getFacts({
        data: { 
            readings: body.readings, notes: doc.notes, links: doc.links, retests: doc.retests, alerts: doc.alerts, patterns, plan, allergies: body.allergies, 
            meals: doc.eaten, total_meal: doc.meals.length, summary: body.haid.summary 
        },
        missing: loaded.filter(dt => dt.data.status === 'error').map(dt => dt.name), foods, allowed
    })

    // Services
    const changeConsent = async (request) => {
        setIsSending(true)
        setError(null)
        try {
            await request()
            // The answers before can have data that is not shared anymore
            setChat([])
            setIsEditing(false)
            await fetchConsent()
        } catch (error) {
            setError(error.response?.data?.message ?? 'Something went wrong. Your choice is not saved')
        } finally {
            setIsSending(false)
        }
    }

    const handleStop = async () => {
        const answer = await Swal.fire({
            icon: 'question',
            title: 'Stop sharing with the AI?',
            text: 'Nothing is sent anymore, and the answers on this page are removed. You can agree again later.',
            showCancelButton: true,
            confirmButtonText: 'Yes, stop'
        })
        if(answer.isConfirmed) changeConsent(() => Axios.delete(`${url}/consent`, { headers }))
    }

    const ask = async (text, is_checked = false) => {
        const asked = text.trim()
        if(asked === '' || isSending || is_loading) return

        const found = is_checked ? null : getUrgent(asked)
        setUrgent(found)
        setError(null)
        if(found) return setQuestion(asked)

        setIsSending(true)
        const check_data = { index: body.index, check: body.check }
        const is_checkable = body.status === 'ready'
        const facts = getFactList(consent.parts, is_checkable ? checkFoods(asked, check_data) : [])
        const history = chat.filter(dt => dt.answer.kind === 'explain').slice(-max_history).map(dt => ({ question: dt.question, answer: dt.answer.text }))
        try {
            const response = await Axios.post(`${url}/ask`, { question: asked, facts, history, consent_version }, { headers, timeout: max_wait })
            const answer = readAnswer(response.data?.data, facts)
            const foods = is_checkable ? checkFoods(`${asked}. ${answer.kind === 'explain' ? answer.text : ''}`, check_data) : []
            setChat(prev => [...prev, { question: asked, answer, foods }])
            setQuestion('')
        } catch (error) {
            setQuestion(asked)
            if(error.response?.status === 403){
                await fetchConsent()
                setError('Your permission is not valid anymore. Please agree again, then send your question.')
            } else {
                setError(error.response?.status === 429 ? error.response.data?.message ?? 'You asked a lot of questions. Try again later.' : "We couldn't get an answer now. Your question is still here, so you can try again.")
            }
        } finally {
            setIsSending(false)
        }
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        ask(question)
    }
    const handleKey = (e) => {
        if(e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) handleSubmit(e)
    }

    const getAnswer = ({ question, answer, foods }, idx) => (
        <li key={idx} data-kind={answer.kind}>
            <p className='ask-question'><span className='visually-hidden'>You asked : </span>{question}</p>
            <div className='body-check'>
                {answer.text.split(/\n+/).map((text, key) => <p key={key}>{text}</p>)}
                {foods.length > 0 && <><p><b>What the rules say, and not the AI :</b></p><ul>{foods.map(getFoodRow)}</ul></>}
                {
                    answer.kind === 'explain' &&
                        <>
                            <details className='ask-facts'>
                                <summary>Based on {answer.used.length} {answer.used.length === 1 ? 'finding' : 'findings'} of SmartDoc</summary>
                                <ul>{answer.used.map(dt => <li key={dt.id}>{dt.text}</li>)}</ul>
                            </details>
                            <p className='body-check-note'>Written by an AI, so it can be wrong. It doesn't replace your doctor.</p>
                        </>
                }
            </div>
        </li>
    )

    const getContent = () => {
        if(consent.status === 'loading') return <ComponentLoading type='text'/>
        if(consent.status === 'missing') return <p className='mb-0'>This isn't available yet. Everything else works without it.</p>
        if(consent.status === 'error') return <p className='mb-0' role='alert'>We couldn't check your permission, so nothing can be sent. <button type='button' className='btn btn-link p-0 align-baseline' onClick={fetchConsent}>Try again</button></p>
        if(consent.parts.length === 0 || isEditing) return (
            <div className='ask-body'><ComponentAskConsent parts={consent.parts} getPreview={getFactList} isSubmitting={isSending} error={error} onstop={handleStop} oncancel={() => setIsEditing(false)}
                onsave={(parts) => changeConsent(() => Axios.put(`${url}/consent`, { version: consent_version, parts, is_adult: true }, { headers }))}/></div>
        )

        return (
            <>
                <div className='ask-body' ref={chatRef}>
                    <div aria-live='polite'>
                        {chat.length > 0 && <ol className='ask-chat'>{chat.map(getAnswer)}</ol>}
                        {isSending && <p className='ask-wait'>Reading your findings...</p>}
                    </div>
                    {
                        chat.length === 0 && !is_loading &&
                            <div className='smart-foods ask-suggestions'>
                                {getSuggestions({ readings: body.readings, plan, patterns }, consent.parts).map(text => <button type='button' className='level-chip' key={text} disabled={isSending} onClick={() => ask(text)}>{text}</button>)}
                            </div>
                    }
                </div>
                {
                    urgent &&
                        <div className='haid-error' role='alert' data-urgent={urgent.type}>
                            {urgent.text}
                            {urgent.type === 'emergency' && <p className='mb-0 mt-2'><button type='button' className='btn btn-link p-0' onClick={() => ask(question, true)}>It doesn't happen now, send my question</button></p>}
                        </div>
                }
                {error && <p className='haid-error' role='alert'>{error}</p>}
                <form className='ask-form' onSubmit={handleSubmit}>
                    <div className='form-floating'>
                        <textarea className='form-control' id='ask-input' placeholder='Your question' maxLength={max_question} aria-describedby='ask-help' value={question} onKeyDown={handleKey}
                            onChange={(e) => {
                                setQuestion(e.target.value)
                                setUrgent(null)
                            }}></textarea>
                        <label htmlFor='ask-input'>Your question</label>
                    </div>
                    <button type='submit' className='btn btn-primary' disabled={question.trim() === '' || isSending || is_loading}><FontAwesomeIcon icon={faPaperPlane}/> {isSending ? 'Asking...' : 'Ask'}</button>
                </form>
                <p className='card-caption mb-0' id='ask-help'>You share : {ask_parts.filter(dt => consent.parts.includes(dt.key)).map(dt => dt.name).join(', ')}. The answers are gone when you leave this page.</p>
            </>
        )
    }

    return (
        <section className='card-box ask-panel' id='ask'>
            <div className='smart-head'>
                <div>
                    <h2 className='card-title'>Ask SmartDoc <span className='level-chip'>AI</span></h2>
                    <p className='card-caption'>Ask what a finding means, in your own words. The AI explains it, but the rules of SmartDoc decide.</p>
                </div>
                {consent.status === 'ready' && consent.parts.length > 0 && !isEditing && <button type='button' className='btn btn-light' disabled={isSending} onClick={() => setIsEditing(true)}>Change what I share</button>}
            </div>
            {getContent()}
        </section>
    )
}

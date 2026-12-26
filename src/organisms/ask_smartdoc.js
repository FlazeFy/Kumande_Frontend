"use client"
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { getLocal } from '../modules/storages/local'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPaperPlane, faTrash } from '@fortawesome/free-solid-svg-icons'
import { fetchData } from '../modules/body/fetch_data'
import { getToday, toDay } from '../modules/helpers/haid'
import { getChatTime, groupChat, readSaved } from '../modules/smartdoc/ask_chat'
import { ask_parts, checkFoods, consent_version, getFacts, getSuggestions, getUrgent, max_question, readAnswer } from '../modules/smartdoc/ask_facts'
import { body_levels } from '../molecules/body_check'
import ComponentLoading from '../atoms/loading'
import ComponentAskConsent from './ask_consent'

const max_wait = 60000
const empty_chat = { status: 'loading', rows: [], has_more: false }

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
    // Saved by the API. rows has the oldest first, status is loading, error, or ready
    const [chat, setChat] = useState(empty_chat)
    const [isLoadingOlder, setIsLoadingOlder] = useState(false)
    const [pending, setPending] = useState(null)
    // Only what is answered now is read out loud, and not the chat of the past
    const [spoken, setSpoken] = useState('')
    const [question, setQuestion] = useState('')
    const [urgent, setUrgent] = useState(null)
    const [error, setError] = useState(null)
    const [isSending, setIsSending] = useState(false)
    const chatRef = useRef(null)
    // The height before older messages are put on top, so what is read now stays in place
    const heightRef = useRef(null)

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

    const is_allowed = consent.parts.length > 0
    // A question that is sent while the chat loads would be lost when the chat arrives
    const is_ready = !isSending && !isLoadingOlder && !is_loading && chat.status !== 'loading'
    const fetchChat = useCallback((before) => fetchData(`/smartdoc/chat${before ? `?before=${before}` : ''}`, token).then(data => {
        if(!Array.isArray(data?.items)) throw new Error('The chat has no items')
        return { rows: data.items.map(readSaved).reverse(), has_more: data.has_more === true }
    }), [token])
    const loadChat = useCallback(() => {
        setChat(empty_chat)
        return fetchChat().then(result => setChat({ status: 'ready', ...result })).catch(() => setChat({ ...empty_chat, status: 'error' }))
    }, [fetchChat])

    useEffect(() => {
        if(is_allowed) loadChat()
    }, [is_allowed, loadChat])

    // Only the conversation scrolls. Start at the newest question, so the answer is read from its top
    useLayoutEffect(() => {
        const box = chatRef.current
        if(!box) return
        if(heightRef.current !== null){
            box.scrollTop += box.scrollHeight - heightRef.current
            heightRef.current = null
            return
        }
        const last = [...box.querySelectorAll('.ask-chat > li')].pop()
        // Below the date, which stays on top
        if(last) box.scrollTop += last.getBoundingClientRect().top - box.getBoundingClientRect().top - 40
    }, [chat, isEditing, body.status])
    useEffect(() => {
        if(pending !== null && chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight
    }, [pending])

    const is_checkable = body.status === 'ready'
    const { index, check } = body
    const today = toDay(getToday())
    // The levels are never saved, because they change with every new test
    const groups = useMemo(() => groupChat(chat.rows, today).map(group => ({ ...group, rows: group.rows.map(row => ({
        ...row, foods: is_checkable ? checkFoods(`${row.question}. ${row.answer.kind === 'explain' ? row.answer.text : ''}`, { index, check }) : []
    })) })), [chat.rows, today, is_checkable, index, check])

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
            text: 'Nothing is sent anymore, and your saved chat is deleted. You can agree again later.',
            showCancelButton: true,
            confirmButtonText: 'Yes, stop and delete'
        })
        if(answer.isConfirmed) changeConsent(() => Axios.delete(`${url}/consent`, { headers }))
    }

    const ask = async (text, is_checked = false) => {
        const asked = text.trim()
        if(asked === '' || !is_ready) return

        const found = is_checked ? null : getUrgent(asked)
        setUrgent(found)
        setError(null)
        if(found) return setQuestion(asked)

        setIsSending(true)
        setPending(asked)
        setQuestion('')
        const facts = getFactList(consent.parts, is_checkable ? checkFoods(asked, { index, check }) : [])
        const known = new Set(chat.rows.map(dt => dt.id))
        try {
            // The API saves it, and takes the questions before this one from there
            const response = await Axios.post(`${url}/ask`, { question: asked, facts, consent_version }, { headers, timeout: max_wait })
            const data = response.data?.data
            const answer = readAnswer(data, facts)
            setChat(prev => ({ ...prev, rows: [...prev.rows, { id: data?.id ?? null, question: asked, created_at: data?.created_at ?? new Date().toISOString(), answer }] }))
            setSpoken(answer.text)
        } catch (error) {
            // Without a response the answer can still be saved, for example when it took too long
            const saved = error.response ? null : await fetchChat().catch(() => null)
            if(chat.status === 'ready' && saved?.rows.some(dt => !known.has(dt.id) && dt.question === asked)) return setChat({ status: 'ready', ...saved })

            setQuestion(asked)
            if(error.response?.status === 403){
                await fetchConsent()
                setError('Your permission is not valid anymore. Please agree again, then send your question.')
            } else {
                setError(error.response?.status === 429 ? error.response.data?.message ?? 'You asked a lot of questions. Try again later.' : "We couldn't get an answer now. Your question is still here, so you can try again.")
            }
        } finally {
            setPending(null)
            setIsSending(false)
        }
    }

    const handleOlder = async () => {
        setIsLoadingOlder(true)
        setError(null)
        try {
            const older = await fetchChat(chat.rows.find(dt => dt.id)?.id)
            heightRef.current = chatRef.current?.scrollHeight ?? null
            setChat(prev => ({ ...prev, rows: [...older.rows, ...prev.rows], has_more: older.has_more }))
        } catch (error) {
            setError("We couldn't load the older messages. Try again in a moment.")
        } finally {
            setIsLoadingOlder(false)
        }
    }

    // One message, or the whole chat without a row
    const handleDelete = async (row) => {
        const answer = await Swal.fire({
            icon: 'warning',
            title: row ? 'Delete this message?' : 'Delete the whole chat?',
            text: `${row ? 'The question and its answer are' : 'All questions and answers are'} removed from your account. This can't be undone.`,
            showCancelButton: true,
            confirmButtonText: 'Yes, delete'
        })
        if(!answer.isConfirmed) return

        setError(null)
        setIsSending(true)
        try {
            await Axios.delete(`${url}/chat${row ? `/${row.id}` : ''}`, { headers }).catch(error => {
                // Already deleted, for example on another device
                if(error.response?.status !== 404) throw error
            })
            if(row && chatRef.current) heightRef.current = chatRef.current.scrollHeight
            setChat(prev => row ? { ...prev, rows: prev.rows.filter(dt => dt !== row && dt.id !== row.id) } : { ...empty_chat, status: 'ready' })
        } catch (error) {
            setError("We couldn't delete it. Try again in a moment.")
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

    const getAnswer = (row, is_today) => {
        const { id, question, created_at, answer, foods } = row
        return (
            <li key={id ?? created_at} data-kind={answer.kind}>
                <div className='ask-question'><span className='visually-hidden'>You asked : </span>{question}</div>
                <div className='body-check'>
                    {answer.text.split(/\n+/).map((text, key) => <p key={key}>{text}</p>)}
                    {foods.length > 0 && <><p><b>What the rules say today, and not the AI :</b></p><ul>{foods.map(getFoodRow)}</ul></>}
                    {
                        answer.kind === 'explain' &&
                            <>
                                <details className='ask-facts'>
                                    <summary>Based on {answer.used.length} {answer.used.length === 1 ? 'finding' : 'findings'} of SmartDoc{!is_today && ' on that day'}</summary>
                                    <ul>{answer.used.map(dt => <li key={dt.id}>{dt.text}</li>)}</ul>
                                </details>
                                <p className='body-check-note'>Written by an AI, so it can be wrong. It doesn't replace your doctor.</p>
                            </>
                    }
                </div>
                <div className='ask-meta'>
                    <time dateTime={created_at}>{getChatTime(created_at)}</time>
                    {
                        id ?
                            <button type='button' aria-label={`Delete the message : ${question}`} title='Delete this message' disabled={isSending} onClick={() => handleDelete(row)}><FontAwesomeIcon icon={faTrash}/></button>
                        :
                            <span>Not saved</span>
                    }
                </div>
            </li>
        )
    }

    const getChat = () => {
        if(chat.status === 'loading') return <ComponentLoading type='text'/>

        return (
            <>
                {chat.status === 'error' && <p className='smart-notice' role='alert'>We couldn't load your older messages. <button type='button' className='btn btn-link p-0 align-baseline' disabled={isSending} onClick={loadChat}>Try again</button></p>}
                {chat.has_more && <button type='button' className='level-chip ask-older' disabled={isLoadingOlder || isSending} onClick={handleOlder}>{isLoadingOlder ? 'Loading...' : 'Show older messages'}</button>}
                {
                    groups.map(({ day, label, rows }) => (
                        <section className='ask-day' key={day} aria-label={label}>
                            <h3 className='level-chip ask-date'>{label}</h3>
                            <ol className='ask-chat'>{rows.map(row => getAnswer(row, day === today))}</ol>
                        </section>
                    ))
                }
                {
                    pending !== null &&
                        <div className='ask-pending'>
                            <div className='ask-question'>{pending}</div>
                            <p className='ask-wait' role='status'>Reading your findings...</p>
                        </div>
                }
                {
                    // Not again below a conversation of today
                    pending === null && !is_loading && groups[groups.length - 1]?.day !== today &&
                        <div className='smart-foods ask-suggestions'>
                            {getSuggestions({ readings: body.readings, plan, patterns }, consent.parts).map(text => <button type='button' className='level-chip' key={text} disabled={!is_ready} onClick={() => ask(text)}>{text}</button>)}
                        </div>
                }
            </>
        )
    }

    const getContent = () => {
        if(consent.status === 'loading') return <ComponentLoading type='text'/>
        if(consent.status === 'missing') return <p className='mb-0'>This isn't available yet. Everything else works without it.</p>
        if(consent.status === 'error') return <p className='mb-0' role='alert'>We couldn't check your permission, so nothing can be sent. <button type='button' className='btn btn-link p-0 align-baseline' onClick={fetchConsent}>Try again</button></p>
        if(!is_allowed || isEditing) return (
            <div className='ask-body'><ComponentAskConsent parts={consent.parts} getPreview={getFactList} isSubmitting={isSending} error={error} onstop={handleStop} oncancel={() => setIsEditing(false)}
                onsave={(parts) => changeConsent(() => Axios.put(`${url}/consent`, { version: consent_version, parts, is_adult: true }, { headers }))}/></div>
        )

        return (
            <>
                <div className='ask-body is-chat' ref={chatRef} tabIndex='0' role='region' aria-label='Your chat with SmartDoc'>{getChat()}</div>
                <p className='visually-hidden' aria-live='polite'>{spoken}</p>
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
                    <button type='submit' className='btn btn-primary' disabled={question.trim() === '' || !is_ready}><FontAwesomeIcon icon={faPaperPlane}/> {isSending ? 'Asking...' : 'Ask'}</button>
                </form>
                <p className='card-caption mb-0' id='ask-help'>You share : {ask_parts.filter(dt => consent.parts.includes(dt.key)).map(dt => dt.name).join(', ')}. The chat is saved in your account.{chat.rows.length > 0 && <> <button type='button' className='btn btn-link p-0 align-baseline' disabled={isSending} onClick={() => handleDelete()}>Delete chat</button></>}</p>
            </>
        )
    }

    return (
        <section className='card-box ask-panel' id='ask'>
            <div className='smart-head'>
                <div>
                    <h2 className='card-title'>Ask SmartDoc <span className='level-chip'>AI</span></h2>
                    {!(is_allowed && !isEditing && chat.rows.length > 0) && <p className='card-caption'>Ask what a finding means, in your own words. The AI explains it, but the rules of SmartDoc decide.</p>}
                </div>
                {consent.status === 'ready' && is_allowed && !isEditing && <button type='button' className='btn btn-light' disabled={isSending} onClick={() => setIsEditing(true)}>Change what I share</button>}
            </div>
            {getContent()}
        </section>
    )
}

"use client"
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPaperPlane, faRotateRight } from '@fortawesome/free-solid-svg-icons'
import { getHistory, getPlainText, loadChat, max_message, saveChat, suggestions } from '../../../modules/chat/chat'
import { is_mock, sendChat } from '../../../modules/chat/send_chat'
import { getUrgent } from '../../../modules/smartdoc/ask_facts'
import GetAnswer from './get_answer'

const slow_after = 10000
// Below this the user sees how many characters are left
const count_from = 200

// is_new : the user pressed New Chat, so the next thing is a question
export default function GetChat({is_new}) {
    //Initial variable
    const [saved] = useState(loadChat)
    // status is waiting, done, or failed. { id, question, status, answer, error }, the oldest first
    const [rows, setRows] = useState(saved.rows)
    const [question, setQuestion] = useState('')
    const [urgent, setUrgent] = useState(null)
    const [isSlow, setIsSlow] = useState(false)
    // Only a new answer is read out loud, and not the chat that was already there
    const [spoken, setSpoken] = useState('')
    const listRef = useRef(null)
    const inputRef = useRef(null)
    const controllerRef = useRef(null)
    const is_waiting = rows[rows.length - 1]?.status === 'waiting'

    useEffect(() => {
        saveChat(rows)
    }, [rows])

    // Leaving the page stops the question
    useEffect(() => () => controllerRef.current?.abort(), [])

    useEffect(() => {
        if(is_new) inputRef.current.focus()
    }, [is_new])

    // Back from a page that was opened here : the same spot. After a reload : the last question
    useLayoutEffect(() => {
        if(saved.scroll !== null) window.scrollTo(0, saved.scroll)
        else listRef.current?.lastElementChild?.scrollIntoView({ block: 'start' })
    }, [saved])

    // A question shows its waiting text, and an answer is read from its top
    const last = rows[rows.length - 1]
    const step = last && `${last.id} ${last.status}`
    const stepRef = useRef(step)
    useLayoutEffect(() => {
        if(stepRef.current === step) return
        stepRef.current = step
        listRef.current?.lastElementChild?.scrollIntoView({ block: 'start' })
    }, [step])

    useLayoutEffect(() => {
        const input = inputRef.current
        input.style.height = 'auto'
        input.style.height = `${input.scrollHeight}px`
    }, [question])

    useEffect(() => {
        if(!is_waiting) return
        const timeout = setTimeout(() => setIsSlow(true), slow_after)
        return () => {
            clearTimeout(timeout)
            setIsSlow(false)
        }
    }, [is_waiting])

    // Services. older : the chat before this question
    const send = async (text, older) => {
        // Not the state, two fast clicks can come before it changed
        if(controllerRef.current) return
        const controller = new AbortController()
        controllerRef.current = controller

        const row = { id: Date.now(), question: text }
        setSpoken('')
        setRows([...older, { ...row, status: 'waiting' }])
        const result = await sendChat(text, getHistory(older), controller)
        controllerRef.current = null
        if(!result) return

        setRows([...older, result.answer ? { ...row, status: 'done', answer: result.answer } : { ...row, status: 'failed', error: result.error }])
        if(result.answer) setSpoken(getPlainText(result.answer.reply))
        // The API refused the text, so it has to be changed first
        else if(!result.error.can_retry) setQuestion(prev => prev === '' ? text : prev)
    }

    const ask = (text, is_checked = false) => {
        const asked = text.trim()
        if(asked === '' || is_waiting) return

        const found = is_checked ? null : getUrgent(asked, 'This chat')
        setUrgent(found)
        if(found) return setQuestion(asked)

        setQuestion('')
        send(asked, rows)
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        ask(question)
    }
    const handleKey = (e) => {
        if(e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) handleSubmit(e)
    }

    const getRow = (row) => (
        <li key={row.id} data-status={row.status}>
            <div className='ask-question'><span className='visually-hidden'>You asked : </span>{row.question}</div>
            {row.status === 'waiting' && <p className='chat-wait' role='status'><i/><i/><i/> {isSlow ? 'Still checking your data. This can take half a minute...' : 'Checking your data...'}</p>}
            {row.status === 'done' && <GetAnswer answer={row.answer} onopen={() => saveChat(rows, window.scrollY)}/>}
            {
                row.status === 'failed' &&
                    <div className='haid-error' role='alert'>
                        <p className='mb-0'>{row.error.text}</p>
                        {row.error.can_retry && <button type='button' className='btn btn-light mt-2' disabled={is_waiting} onClick={() => send(row.question, rows.filter(dt => dt !== row))}><FontAwesomeIcon icon={faRotateRight}/> Try again</button>}
                    </div>
            }
        </li>
    )

    const left = max_message - question.length

    return (
        <div className='chat'>
            {is_mock && <p className='smart-notice'>These are sample answers, not your data. The AI isn't connected yet.</p>}
            {
                rows.length > 0 ?
                    <ol className='chat-list' ref={listRef}>{rows.map(getRow)}</ol>
                :
                    <section className='chat-welcome'>
                        <h2>What do you want to know?</h2>
                        <p>Ask about your meals, calories, spending, budgets, schedule, lists, and tags. I only read your data, and never change it.</p>
                        <ul>
                            {suggestions.map(text => <li key={text}><button type='button' onClick={() => ask(text)}>{text}</button></li>)}
                        </ul>
                    </section>
            }
            <p className='visually-hidden' aria-live='polite'>{spoken}</p>
            <div className='chat-bottom'>
                {
                    urgent &&
                        <div className='haid-error' role='alert' data-urgent={urgent.type}>
                            {urgent.text}
                            {urgent.type === 'emergency' && <p className='mb-0 mt-2'><button type='button' className='btn btn-link p-0' onClick={() => ask(question, true)}>It doesn't happen now, send my question</button></p>}
                        </div>
                }
                <form className='chat-form' onSubmit={handleSubmit}>
                    <label htmlFor='chat-input' className='visually-hidden'>Your question</label>
                    <textarea id='chat-input' rows='1' ref={inputRef} placeholder='Type your question' maxLength={max_message} aria-describedby='chat-help' value={question} onKeyDown={handleKey}
                        onChange={(e) => {
                            setQuestion(e.target.value)
                            setUrgent(null)
                        }}></textarea>
                    <button type='submit' className='btn btn-primary' aria-label='Send' title='Send' disabled={question.trim() === '' || is_waiting}><FontAwesomeIcon icon={faPaperPlane}/></button>
                </form>
                <p className='chat-help' id='chat-help'>
                    {left < count_from && <b>{left} characters left. </b>}
                    Your question, and the data it needs, are sent to Google Gemini. It can be wrong. For your health, use <a href='/medstory/smartdoc'>Ask SmartDoc</a>.
                </p>
            </div>
        </div>
    )
}

import { getLocal } from '../storages/local.js'
import { readChart } from './chart.js'

export const max_message = 2000
// The API takes 12 messages, so 6 questions with their answers
const max_history = 12
const max_history_text = 8000
const max_saved = 50
// Not localStorage : the chat is gone when the tab is closed, or when the user signs out (clearLocal)
const chat_key = 'chat_sess'

// Questions that the data of this app can answer
export const suggestions = [
    'How many calories did I eat this week?',
    'What did I eat yesterday?',
    'Which ingredients do I eat the most?',
    'Which meals have the most calories?',
    'How much did I spend on food this month?',
    'How much of my budget is left this month?',
    'Where do I spend the most: delivery, dine-in, or cooking?',
    'Show my spending per month this year'
]

const toList = (val) => Array.isArray(val) ? val : []

// Throws without a reply. Everything else is optional, and a wrong part is left out
export const readAnswer = (data) => {
    if(typeof data?.reply !== 'string' || data.reply.trim() === '') throw new Error('The answer has no reply')

    return {
        reply: data.reply,
        intent_label: typeof data.intent_label === 'string' ? data.intent_label : null,
        charts: toList(data.charts).map(readChart).filter(Boolean),
        mentions: toList(data.mentions).filter(dt => dt?.type && dt.id !== undefined && dt.id !== null)
            .map(dt => ({ type: String(dt.type), id: String(dt.id), label: String(dt.label || dt.id), sublabel: dt.sublabel ? String(dt.sublabel) : null })),
        routes: toList(data.routes).filter(dt => dt?.label || dt?.detail).map(dt => ({ type: String(dt.type ?? ''), label: String(dt.label ?? ''), detail: String(dt.detail ?? '') }))
    }
}

// What the AI has to know about the questions before. A question without an answer is not in it
export const getHistory = (rows) => rows.filter(dt => dt.status === 'done')
    .flatMap(dt => [{ role: 'user', content: dt.question }, { role: 'assistant', content: dt.answer.reply.slice(0, max_history_text) }])
    .slice(-max_history)

// The message of the API, or the first one of a field
const getMessage = (body) => {
    const text = [body?.message, ...Object.values(body?.result ?? body?.errors ?? {}).flat()].find(dt => typeof dt === 'string' && dt.trim() !== '')
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : null
}

// What the user reads when a question failed. Sending the same text again doesn't help when the API refused it
export const readError = (status, body) => {
    if(status === 422) return { text: getMessage(body) ?? "This question can't be sent. Change it and try again.", can_retry: false }
    if(status === 429) return { text: "You're asking a bit fast. Wait a minute, then try again.", can_retry: true }
    if(status === 503) return { text: getMessage(body) ?? "The chat isn't available now. Try again later.", can_retry: true }
    return { text: "We couldn't get an answer. Check your connection, then try again.", can_retry: true }
}

// For a screen reader, without the marks of the markdown
export const getPlainText = (reply) => reply
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/^[ \t]*\|?[ \t:|-]+\|?[ \t]*$/gm, '').replace(/[*_`~]+/g, '').replace(/[#>|]+/g, ' ').replace(/\s+/g, ' ').trim()

/**
 * The chat of this tab
 *
 * @returns {Object} rows, and scroll (where the user was when a link was opened, or null)
 */
export const loadChat = () => {
    const empty = { rows: [], scroll: null }
    try {
        const saved = JSON.parse(sessionStorage.getItem(chat_key))
        // Another user can sign in from another tab, and this one still has the old chat
        if(!Array.isArray(saved?.rows) || saved.owner !== getLocal('username_key')) return empty

        return {
            // The page was closed while it waited
            rows: saved.rows.map(dt => dt.status === 'waiting' ? { ...dt, status: 'failed', error: { text: 'You left before the answer was here.', can_retry: true } } : dt),
            scroll: Number.isFinite(saved.scroll) ? saved.scroll : null
        }
    } catch (error) {
        return empty
    }
}

export const saveChat = (rows, scroll = null) => {
    try {
        sessionStorage.setItem(chat_key, JSON.stringify({ owner: getLocal('username_key'), rows: rows.slice(-max_saved), scroll }))
    } catch (error) {
        // Full, or not allowed. The chat still works until the page is closed
    }
}

export const clearChat = () => {
    if(typeof sessionStorage !== 'undefined') sessionStorage.removeItem(chat_key)
}

import { forceLogin } from '../helpers/auth'
import { getTimezoneQuery } from '../helpers/date'
import { getLocal } from '../storages/local'
import { readAnswer, readError } from './chat'

// The one flag of the sample answers. Set it to false when the API has POST /chat
export const is_mock = true

// An answer can need many steps
const max_wait = 120000

// The same for the API and the sample answers : { status, body }, or it throws without a connection
const request = async (message, history, signal) => {
    if(is_mock) return (await import('./mock_chat')).answerMock(message, signal)

    const response = await fetch(`${process.env.GATSBY_API_URL}/api/v1/chat?${getTimezoneQuery()}`, {
        method: 'POST', signal,
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getLocal('token_key')}`
        },
        body: JSON.stringify({ message, history })
    })
    return { status: response.status, body: await response.json().catch(() => null) }
}

/**
 * Asks one question. Never throws
 *
 * @param {string} message
 * @param {Array} history - Result of getHistory
 * @param {AbortController} controller - To stop it when the user leaves
 * @returns {Object} { answer }, { error }, or null when it was stopped or the user has to sign in again
 */
export const sendChat = async (message, history, controller) => {
    let is_late = false
    const timeout = setTimeout(() => {
        is_late = true
        controller.abort()
    }, max_wait)

    try {
        const { status, body } = await request(message, history, controller.signal)
        if(status === 401){
            forceLogin()
            return null
        }
        return status === 200 ? { answer: readAnswer(body?.data) } : { error: readError(status, body) }
    } catch (error) {
        if(controller.signal.aborted && !is_late) return null
        return { error: is_late ? { text: 'The answer took too long. Try again, or ask a smaller question.', can_retry: true } : readError(null) }
    } finally {
        clearTimeout(timeout)
    }
}

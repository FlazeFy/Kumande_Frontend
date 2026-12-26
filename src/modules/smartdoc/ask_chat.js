import { getDayLabel, getLocalDay, parseUTCDatetime } from '../helpers/date.js'
import { readAnswer } from './ask_facts.js'

const day_options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }

// One saved question with its answer. The API keeps the text of the findings behind it, because they change with every new test
export const readSaved = ({ id, question, kind, answer, used, created_at }) => {
    const facts = (Array.isArray(used) ? used : []).map((text, idx) => ({ id: `F${idx + 1}`, text }))
    return { id, question, created_at, answer: readAnswer({ kind, answer, used: facts.map(dt => dt.id) }, facts) }
}

export const getChatTime = (created_at) => {
    const date = parseUTCDatetime(created_at)
    return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

/**
 * The chat in one group for each day of the user, like a message app
 *
 * @param {Array} rows - The oldest first
 * @param {number} today - The day of today as a whole number, like in haid.js
 * @returns {Array} { day, label, rows }
 */
export const groupChat = (rows, today) => {
    const groups = []
    rows.forEach(row => {
        const day = getLocalDay(row.created_at)
        const last = groups[groups.length - 1]
        if(last?.day === day) return last.rows.push(row)
        groups.push({ day, label: day === today ? 'Today' : day === today - 1 ? 'Yesterday' : getDayLabel(day, day_options), rows: [row] })
    })
    return groups
}

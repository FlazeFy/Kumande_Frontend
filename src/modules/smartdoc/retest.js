import { getReadings } from '../body/metric.js'
import { getLocalDay } from '../helpers/date.js'
import { getDayPhase, toDate, toDay } from '../helpers/haid.js'
import { getTrend } from './food_link.js'

// Measured at home on any day, so they don't need an appointment
const home_metrics = ['heart_rate', 'waist', 'bmi']
// How far a test can move to fall in a better phase
const max_shift = 14
const max_soon = 14
const reminder_name = 'Health test on'
// A reminder this close to the date is for the same test
const max_reminder_gap = 21

// The numbers of the same metric before the latest test, the newest first
export const getOlderReadings = (tests, gender, key, day) => tests
    .map(dt => ({ day: getLocalDay(dt.test_date ?? dt.created_at), reading: getReadings({ ...dt, gender })[key] }))
    .filter(dt => dt.reading && dt.day !== null && (day === null || dt.day < day))
    .sort((a, b) => b.day - a.day)

// Some numbers move with the haid. In the same phase as last time they can be compared, and hemoglobin is at its lowest during the haid
const getBestDay = ({ cycle, due, tested_day, today, summary }) => {
    const start = Math.max(due, today)
    if(!cycle || !summary) return { day: start }

    if(cycle === 'after_haid'){
        const phase = getDayPhase(summary, start)
        const haid = phase?.name === 'haid' && phase.cycle.phases.find(dt => dt.name === 'haid')
        return haid ? { day: haid.end + 1, moved: 'after_haid' } : { day: start }
    }

    const last = getDayPhase(summary, tested_day)
    if(!last) return { day: start }
    const [closest] = [...summary.cycles, ...summary.predictions]
        .flatMap(dt => dt.phases)
        .filter(dt => dt.name === last.name && dt.total > 0 && dt.end >= today)
        .map(dt => Math.min(Math.max(start, dt.start, today), dt.end))
        .sort((a, b) => Math.abs(a - start) - Math.abs(b - start))
    return closest !== undefined && Math.abs(closest - start) <= max_shift ? { day: closest, moved: 'same', phase: last.name } : { day: start }
}

/**
 * When to repeat each test that was not normal. A new test moves the date by itself, because the latest one counts
 *
 * @param {Array} rules - "seen" is first or again (the test before was in this range too), or any. Without days, a doctor decides
 * @param {Array} tests - Rows of the body history, to know if the test before was not normal too
 * @returns {Object} groups (tests of the same day, the first one first), doctor (no date, with the reason), and unknown (not normal, and without a rule)
 */
export const getRetests = ({ rules, readings, tests = [], gender, summary, today }) => {
    const groups = new Map()
    const doctor = []
    const unknown = []

    Object.entries(readings).forEach(([key, reading]) => {
        const trend = getTrend(reading.status)
        if(!trend) return

        const tested_day = getLocalDay(reading.tested_at)
        const [before] = getOlderReadings(tests, gender, key, tested_day)
        const isSame = (rule) => rule.status.includes(before?.reading.status) || (before?.reading.tone === 'danger' && getTrend(before.reading.status) === trend)
        const rule = rules.find(dt => dt.metric === key && dt.status.includes(reading.status) && (dt.seen === 'any' || (dt.seen === 'again') === isSame(dt)))
        const item = { key, reading, tested_day }

        if(!rule) return !home_metrics.includes(key) && unknown.push(item)
        if(rule.days === null || tested_day === null) return doctor.push({ ...item, text: rule.text })

        const due = tested_day + rule.days
        const { day, ...hint } = getBestDay({ cycle: rule.cycle, due, tested_day, today, summary })
        const group = groups.get(day) ?? { day, state: 'later', items: [] }
        group.items.push({ ...item, ...hint, due, text: rule.text })
        if(due <= today) group.state = 'due'
        else if(group.state !== 'due' && day - today <= max_soon) group.state = 'soon'
        groups.set(day, group)
    })

    // A very high or very low number can't wait, so it comes before the others
    const isUrgent = ({ reading }) => reading.status.startsWith('Very')
    return { groups: [...groups.values()].sort((a, b) => a.day - b.day), doctor: doctor.sort((a, b) => isUrgent(b) - isUrgent(a)), unknown }
}

// The message goes to Telegram or LINE, so it never says which test it is or what the number was
export const getReminderData = (date) => ({
    reminder_name: `${reminder_name} ${date}`,
    reminder_body: "It's time to repeat a health test. Open SmartDoc to see which one.",
    reminder_type: 'Once',
    reminder_context: [{ time: date }],
    is_active: true
})

// The days of the reminders for a test that are turned on and still have to come
export const getReminderDays = (rows, today) => rows
    .filter(dt => dt.reminder_type === 'Once' && dt.id_rel_reminder && dt.reminder_name?.includes(reminder_name))
    .flatMap(dt => dt.reminder_context ?? [])
    .map(dt => /^\d{4}-\d{2}-\d{2}$/.test(dt.time) ? toDay(dt.time) : null)
    .filter(day => day !== null && day >= today)
    .sort((a, b) => a - b)

export const findReminder = (days, group) => days
    .filter(day => Math.abs(day - group.day) <= max_reminder_gap)
    .sort((a, b) => Math.abs(a - group.day) - Math.abs(b - group.day))[0] ?? null

// Tomorrow at the earliest, because the reminders of today can already be sent
export const getReminderDate = (group, today) => toDate(Math.max(group.day, today + 1))

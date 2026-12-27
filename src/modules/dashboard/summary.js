import { countIngredients } from '../smartdoc/meals.js'
import { getDayLabel, parseUTCDatetime, getLocalDay } from '../helpers/date.js'

const top_days = 30
const max_top = 5
const strip_days = 7

export const getDayMeals = (meals, day) => meals.filter(dt => dt.day === day)
export const getCalorie = (meals) => meals.reduce((sum, dt) => sum + dt.calorie, 0)

// Calories for each day of the user, { 20814: 1250 }. The API counts the days in its own timezone, so an early breakfast can be a day off
export const getDayCalories = (meals) => meals.reduce((totals, dt) => ({ ...totals, [dt.day]: (totals[dt.day] ?? 0) + dt.calorie }), {})

/**
 * How many days in a row have a meal. Today still counts when nothing is added yet, because the day is not over
 *
 * @param {Array} meals - Result of getMeals
 * @param {number} today - The day as a whole number, like in haid.js
 * @returns {Object} current, best (in the loaded days), is_today (a meal is added today), and strip (the last 7 days, { day, is_filled })
 */
export const getStreak = (meals, today) => {
    const days = new Set(meals.map(dt => dt.day).filter(day => day <= today))
    const is_today = days.has(today)
    const countFrom = (day) => {
        let total = 0
        while(days.has(day - total)) total++
        return total
    }
    // Only the last day of every row is counted
    const best = [...days].filter(day => !days.has(day + 1)).reduce((max, day) => Math.max(max, countFrom(day)), 0)

    return {
        current: countFrom(is_today ? today : today - 1), best, is_today,
        strip: Array.from({ length: strip_days }, (_, idx) => today - strip_days + 1 + idx).map(day => ({ day, is_filled: days.has(day) }))
    }
}

// What is in most of the meals of the last 30 days. [{ name, total, share }], the share is in percent of the most eaten one
export const getTopIngredients = (meals, today) => {
    const rows = countIngredients(meals.filter(dt => dt.day <= today && dt.day > today - top_days)).slice(0, max_top)
    return rows.map(dt => ({ ...dt, share: Math.round(dt.total / rows[0].total * 100) }))
}

// "Today, 14:00", "Tomorrow, 08:00", or "Fri, Jan 2, 14:00"
const getNextText = (time, today) => {
    const day = getLocalDay(time)
    const clock = parseUTCDatetime(time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    const name = day === today ? 'Today' : day === today + 1 ? 'Tomorrow' : getDayLabel(day, { weekday: 'short', day: 'numeric', month: 'short' })
    return `${name}, ${clock}`
}

/**
 * The reminders that are turned on, the next one first
 *
 * @param {Array} rows - Rows of /reminder. An older API has no next_at, then the text says how often it comes
 * @param {number} today - The day as a whole number
 * @returns {Array} { id, name, text }
 */
export const getReminders = (rows, today) => rows
    // A built-in reminder without a date anymore, like one that was sent once, has nothing to come
    .filter(dt => dt.id_rel_reminder && dt.next_at !== null)
    .sort((a, b) => String(a.next_at ?? '').localeCompare(String(b.next_at ?? '')))
    .map(dt => ({
        id: dt.id_rel_reminder,
        name: dt.reminder_name,
        text: dt.next_at ? getNextText(dt.next_at, today) : [dt.reminder_type, ...(dt.reminder_context ?? []).map(item => item.time)].filter(Boolean).join(', ')
    }))

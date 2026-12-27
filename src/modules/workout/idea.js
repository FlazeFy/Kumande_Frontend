import { goals } from './week.js'

/**
 * What to do today
 *
 * @param {Array} plans - The plans of today, from getPlanWeek
 * @param {Object} week - Result of getWeek for this week
 * @param {number} today - The day as a whole number
 * @param {Object} phase - The row of haid_phase.js for today, or null
 * @returns {Object} title, text, plan (the first one that is not done, or null), and tips (from the haid phase)
 */
export const getIdea = ({ plans, week, today, phase }) => {
    const plan = plans.find(dt => dt.status !== 'done') ?? null
    const is_moved = week.days.some(dt => dt.day === today && dt.workouts.length > 0)
    const tips = phase?.move ?? []
    const cardio = Math.max(0, goals.cardio - week.cardio)
    const strength = Math.max(0, goals.strength - week.strength)

    if(plan) return { title: 'Planned for today', text: null, plan, tips }
    if(is_moved) return { title: 'You moved today, well done', text: 'Drink enough, and give your muscles some rest.', plan, tips: [] }
    // The phase says how hard, so the goal of the week is only a note then
    if(phase) return { title: phase.move[0], text: null, plan, tips: tips.slice(1) }
    if(cardio === 0 && strength === 0) return { title: 'Your week is complete', text: 'A walk or some stretching keeps you moving. Rest is fine too.', plan, tips }
    if(strength > 0 && (cardio === 0 || week.cardio / goals.cardio > week.strength / goals.strength)) return { title: 'A good day for weights', text: `Train your muscles on ${strength} more ${strength === 1 ? 'day' : 'days'} to complete this week.`, plan, tips }
    return { title: `${Math.min(30, cardio)} minutes that raise your heartbeat`, text: 'Like brisk walking, cycling, or swimming. Every part counts, so you can split it over the day.', plan, tips }
}

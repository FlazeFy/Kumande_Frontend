import { getDayLabel } from '../helpers/date.js'
import { getWeekDay } from './plan_check.js'

const max_item = 3
const recent_symptom = 7
const recent_meal = 14
const max_food = 2

export const critical_texts = {
    blood_pressure: 'Wait at least a minute and measure it again. If it is still this high, contact a doctor right away. With chest pain, trouble breathing, or weakness, get emergency help.',
    potassium: 'A level this high can disturb your heartbeat. Contact a doctor today. With chest pain or weak muscles, get emergency help.'
}

export const getNumberTitle = ({ metric, text, status }) => `${metric.name} ${text}, ${status}`

// "Beef and Shrimp"
export const joinNames = (names) => names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`
export const getMealCount = (total) => `${total} ${total === 1 ? 'meal' : 'meals'}`

// What the meals before a test say about it, in one sentence
export const getLinkText = ({ trend, days, total, worse, better }) => {
    const period = days === 1 ? 'on the day of the test' : `in the ${days} days before the test`
    if(worse.total > 0) return `${worse.total} of ${getMealCount(total)} ${period} can ${trend === 'high' ? 'raise' : 'lower'} it, mostly ${joinNames(worse.foods.slice(0, max_food).map(dt => dt.name))}.`
    if(trend === 'low' && better.has_rule) return `${better.total} of ${getMealCount(total)} ${period} can help to raise it.`
    return `None of the ${getMealCount(total)} ${period} is known to ${trend === 'high' ? 'raise' : 'lower'} it, so ask a doctor for the reason.`
}

const getNumberItems = (readings, links) => Object.entries(readings).flatMap(([key, reading]) => {
    const title = getNumberTitle(reading)
    const base = { topics: [`metric:${key}`], title }
    // A very low hemoglobin and eGFR already have their advice in the rules of the haid, for everyone
    if(reading.status === 'Very High') return [{ ...base, score: critical_texts[key] ? 95 : 82, level: 'doctor', action: { label: 'See your numbers', href: '/medstory/mybody' },
        text: critical_texts[key] ?? 'This is far above normal, and food alone is not enough. Show it to a doctor.' }]

    const link = links.find(dt => dt.key === key)
    if(!link) return []
    const is_danger = reading.tone === 'danger'
    if(link.state !== 'ready') return is_danger ? [{ ...base, score: 45, level: 'watch', text: 'This is outside the normal range. Ask a doctor what it means for you.', action: { label: 'See your numbers', href: '/medstory/mybody' } }] : []
    return [{ ...base, score: is_danger ? 60 : 40, level: 'watch', text: getLinkText(link), action: { label: 'See the food behind it', href: '#food-link' } }]
})

const getSymptomItems = (patterns, today) => patterns.flatMap(pattern => {
    const { key, name, last, links, suspects, phase, is_urgent, is_recent } = pattern
    const action = { label: 'See your symptoms', href: '/medstory/symptom' }
    const is_new = today - last.day <= recent_symptom
    const items = []

    if(is_urgent && is_new) items.push({ topics: [`symptom:${key}`], score: 100, level: 'doctor', title: `${name} on ${getDayLabel(last.day)}`, action,
        text: 'This can be a serious allergic reaction. See a doctor, even if it is gone now. If it comes back, get emergency help right away.' })
    else if(last.severity === 3 && is_new) items.push({ topics: [`symptom:${key}`], score: 65, level: 'watch', title: `Severe ${name.toLowerCase()} on ${getDayLabel(last.day)}`, action,
        text: "See a doctor if it comes back, or if it doesn't go away." })

    if(is_recent) links.forEach(dt => items.push({ topics: [`metric:${dt.metric}`], score: dt.level === 'doctor' ? 85 : 58, level: dt.level, title: `${name}, with ${dt.title}`, text: dt.text, action }))
    suspects.filter(dt => !dt.is_known).forEach(dt => items.push({ topics: [`food:${dt.name}`], score: is_urgent ? 92 : 70, level: is_urgent ? 'doctor' : 'watch', title: `${name} after ${dt.name}`, action,
        text: `It came after ${dt.followed} of ${getMealCount(dt.total)} with ${dt.name}, and after ${dt.other_followed} of ${dt.other_total} other meals.` }))
    if(phase) items.push({ topics: [`phase:${key}`], score: 35, level: 'info', title: `${name} in your ${phase.name} phase`, action,
        text: `${phase.total} of the ${phase.all} days with it were in this phase, so your cycle can be the reason.` })

    return items
})

// The newest meal with each allergy. The user can have had it by mistake
const getAllergyItems = (meals, check, today) => {
    const found = new Map()
    meals.filter(meal => today - meal.day <= recent_meal && meal.day <= today && meal.ingredients.length > 0).forEach(meal => {
        check(meal.ingredients[0].name, meal.name, meal.day).reasons
            .filter(dt => dt.level === 'prohibited' && dt.title.startsWith('Allergy'))
            .forEach(dt => found.set(dt.title, { meal, text: dt.text }))
    })
    return [...found].map(([title, { meal, text }]) => ({ topics: [title], score: 80, level: 'watch', title, text: `You had ${meal.name} on ${getDayLabel(meal.day)}. ${text}`, action: { label: 'See your allergies', href: '/medstory/allergic' } }))
}

const getPlanItems = (plan) => {
    const meals = plan.flatMap(({ day, meals }) => meals.map(meal => ({ ...meal, day })))
    const level = ['prohibited', 'warning'].find(name => meals.some(meal => meal.level === name))
    if(!level) return []

    const found = meals.filter(meal => meal.level === level)
    const [first] = found
    return [{ topics: ['plan'], score: level === 'prohibited' ? 75 : 50, level: 'watch', action: { label: 'See the next 7 days', href: '#plan' },
        title: `${found.length} planned ${found.length === 1 ? 'meal' : 'meals'} ${level === 'prohibited' ? "you shouldn't have" : 'to be careful with'}`,
        text: `${getWeekDay(first.day)} ${first.category.toLowerCase()}, ${first.name}. ${first.result.reasons[0].title}.` }]
}

const getRetestItems = ({ groups }) => {
    const names = groups.filter(dt => dt.state === 'due').flatMap(dt => dt.items.map(item => item.reading.metric.name))
    if(names.length === 0) return []
    return [{ topics: ['retest'], score: 48, level: 'watch', title: names.length === 1 ? `Time to test your ${names[0]} again` : `Time to repeat ${names.length} tests`, action: { label: 'See when to test again', href: '#retest' },
        text: `${names.length === 1 ? 'It was' : `${joinNames(names)} were`} not normal last time. A new test shows if it changed.` }]
}

/**
 * The most important things of all health data, the most serious first. One body number is only shown once
 *
 * @param {Array} alerts - Result of getCycleAlerts. Some of them are for everyone, also without a haid
 * @param {boolean} is_haid - If the user has a haid saved
 * @param {Object} phase_food - A rule of getPhaseFoods with its picks, for when there is little to worry about
 * @param {Object} retests - Result of getRetests
 * @returns {Object} items (3 at most, for the page), more (how many are left out), and concerns (the titles of all that need a doctor, for the report)
 */
export const getBriefing = ({ readings, alerts, links, plan, patterns, meals, check, today, phase_food, is_haid, retests }) => {
    const number_action = is_haid ? { label: 'See your phase', href: '/medstory/haid' } : { label: 'See your numbers', href: '/medstory/mybody' }
    const all = [
        ...getNumberItems(readings, links),
        ...alerts.map(({ level, title, text, metrics }) => ({ topics: metrics.map(key => `metric:${key}`), score: { doctor: 90, watch: 55, info: 20 }[level], level, title, text, action: number_action })),
        ...getSymptomItems(patterns, today),
        ...getAllergyItems(meals, check, today),
        ...getPlanItems(plan),
        ...getRetestItems(retests),
        ...(phase_food ? [{ topics: ['phase_food'], score: 10, level: 'info', title: `${phase_food.title} is good for you in this phase`, text: `${phase_food.reason} For example ${joinNames(phase_food.picks.slice(0, 3))}.`, action: { label: 'See your phase', href: '/medstory/haid' } }] : [])
    ].sort((a, b) => b.score - a.score)

    const used = new Set()
    const items = all.filter(dt => {
        const is_new = dt.topics.some(topic => !used.has(topic))
        dt.topics.forEach(topic => used.add(topic))
        return is_new
    })
    return {
        items: items.slice(0, max_item).map(({ level, title, text, action }) => ({ level, title, text, action })),
        more: Math.max(0, items.length - max_item),
        concerns: items.filter(dt => dt.level === 'doctor').map(dt => dt.title)
    }
}

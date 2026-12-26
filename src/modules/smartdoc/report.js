import { metric_groups, metrics } from '../body/metric.js'
import { getLocalDay } from '../helpers/date.js'
import { getCycleFlags } from '../helpers/haid.js'
import { getLinkText, getNumberTitle } from './briefing.js'
import { countIngredients, hasTrait } from './meals.js'
import { getOlderReadings } from './retest.js'
import { severities } from './symptom_pattern.js'

const max_older = 3
const max_food = 8
// The BMI has no group on the page of the body info, because it has a card of its own
const last_group = metric_groups[metric_groups.length - 1]

const food_groups = [
    { name: 'High in salt', traits: ['high_sodium'] },
    { name: 'High in sugar', traits: ['high_sugar', 'sugary_drink'] },
    { name: 'Fast carbs, like white rice', traits: ['fast_carb'] },
    { name: 'High in saturated fat', traits: ['saturated_fat'] },
    { name: 'High in purines', traits: ['high_purine'] },
    { name: 'Red meat', traits: ['red_meat'] },
    { name: 'High in fiber', traits: ['high_fiber'] },
    { name: 'Rich in iron', traits: ['high_iron'] },
    { name: 'Alcohol', traits: ['alcohol'] },
    { name: 'Caffeine', traits: ['caffeine'] }
]

// The latest number of every test, with the ones before it
const getNumbers = ({ readings, notes, tests, gender }) => metric_groups
    .map(name => ({
        name,
        rows: metrics.filter(dt => (dt.group ?? last_group) === name && readings[dt.key]).map(({ key }) => {
            const reading = readings[key]
            const { day, phase } = notes[key] ?? { day: getLocalDay(reading.tested_at), phase: null }
            return { key, reading, day, phase, is_normal: reading.tone === 'good', older: getOlderReadings(tests, gender, key, day).slice(0, max_older) }
        })
    }))
    .filter(dt => dt.rows.length > 0)

const getCycle = (summary) => {
    if(!summary) return null
    const { average_cycle, average_period, total_cycle, latest, late, is_stale, current } = summary
    return {
        average_cycle, average_period, total_cycle, late: is_stale ? 0 : late, current,
        first_day: latest.start,
        last_day: latest.item?.end_date ? latest.start + latest.period - 1 : null,
        ...getCycleFlags(summary)
    }
}

export const getSuspectText = ({ name, followed, total, other_followed, other_total }) => `after ${followed} of ${total} meals with ${name}, and ${other_followed} of ${other_total} other meals`

const getSymptoms = (patterns, rows) => patterns.map(({ key, name, total, last, is_urgent, phase, suspects, links }) => ({
    key, name, total, is_urgent,
    last_day: last.day,
    worst: severities.find(dt => dt.key === Math.max(...rows.filter(row => row.symptom === key).map(row => Number(row.severity))))?.name,
    phase: phase ? { name: phase.name, text: `${phase.total} of the ${phase.all} days` } : null,
    foods: suspects.map(getSuspectText),
    numbers: links.map(dt => dt.title)
}))

const getEating = ({ meals, links, today }) => {
    const eaten = meals.filter(meal => meal.day <= today)
    if(eaten.length === 0) return null

    // Counted from the first meal, because someone who just started has no older days
    const from = eaten[0].day
    const known = eaten.filter(meal => meal.ingredients.some(row => row.traits))
    const share = (total) => Math.round(total / known.length * 100)
    return {
        from, days: today - from + 1,
        logged: new Set(eaten.map(meal => meal.day)).size,
        total: eaten.length,
        unknown: eaten.length - known.length,
        foods: countIngredients(eaten).slice(0, max_food),
        groups: food_groups
            .map(({ name, traits }) => ({ name, total: known.filter(meal => hasTrait(meal, traits)).length }))
            .filter(dt => dt.total > 0)
            .map(dt => ({ ...dt, share: share(dt.total) }))
            .sort((a, b) => b.total - a.total),
        links: links.filter(dt => dt.state === 'ready').map(dt => ({ title: getNumberTitle(dt.reading), text: getLinkText(dt) }))
    }
}

/**
 * Everything of the report for a doctor. Only facts and counts, without the tips for the user
 *
 * @param {Array} concerns - The findings of the briefing that need a doctor
 */
export const getReport = ({ readings, notes, tests, gender, summary, patterns, symptoms, meals, links, today, concerns }) => ({
    concerns,
    numbers: getNumbers({ readings, notes, tests, gender }),
    cycle: getCycle(summary),
    symptoms: getSymptoms(patterns, symptoms),
    eating: getEating({ meals, links, today })
})

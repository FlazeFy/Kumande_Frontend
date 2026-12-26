import { getCycleFlags, getDayPhase } from '../helpers/haid.js'
import { getLocalDay } from '../helpers/date.js'

const alert_levels = ['info', 'watch', 'doctor']
const max_pick = 6
// Can be fine to eat, but not something to suggest. Organ meat has too much vitamin A for someone who could be pregnant
const unpicked_traits = ['organ_meat', 'alcohol', 'high_sugar', 'sugary_drink']
const max_example = 4
const max_avoided = 3

// What is true about the user on any day, next to the phase
const getMoments = (summary, readings) => {
    const { is_unusual_cycle, is_long_haid } = summary ? getCycleFlags(summary) : {}
    return [
        'any',
        is_unusual_cycle && 'unusual_cycle',
        is_long_haid && 'long_haid',
        ['Low', 'Very Low'].includes(readings.hemoglobin?.status) && 'low_hemoglobin'
    ].filter(Boolean)
}

// The phase on the day of each number, and how that phase can move it. The phase of today says nothing about an older test
export const getReadingNotes = ({ rules, readings, summary }) => {
    const moments = getMoments(summary, readings)
    const notes = {}

    Object.entries(readings).forEach(([key, reading]) => {
        const day = getLocalDay(reading.tested_at)
        const phase = summary && day !== null ? getDayPhase(summary, day) : null
        const texts = rules
            .filter(rule => rule.kind === 'reading' && rule.metric === key && (rule.moment === phase?.name || moments.includes(rule.moment)) && (!rule.status || rule.status === reading.status))
            .map(rule => rule.text)
        notes[key] = { day, phase, texts }
    })

    return notes
}

// What the numbers mean in the phase of today, the most serious first. The same advice for two numbers is shown once
export const getCycleAlerts = ({ rules, readings, summary }) => {
    const moments = [summary?.current?.name, ...getMoments(summary, readings)]
    const alerts = []

    rules
        .filter(rule => rule.kind === 'now' && moments.includes(rule.moment) && readings[rule.metric] && (!rule.status || rule.status === readings[rule.metric].status))
        .forEach(rule => {
            const { metric, text, status } = readings[rule.metric]
            const title = `${metric.name} ${text}, ${status}`
            const same = alerts.find(dt => dt.text === rule.text)
            if(same){
                same.title = `${same.title} and ${title}`
                same.metrics.push(rule.metric)
            } else {
                alerts.push({ level: rule.level, title, text: rule.text, metrics: [rule.metric] })
            }
        })

    return alerts.sort((a, b) => alert_levels.indexOf(b.level) - alert_levels.indexOf(a.level))
}

// One of each category first, otherwise a list of iron rich food is only meat
const pickVaried = (items, limit) => {
    const groups = new Map()
    items.forEach(dt => groups.set(dt.row.category, [...(groups.get(dt.row.category) ?? []), dt]))

    const picks = []
    for(let turn = 0; picks.length < Math.min(limit, items.length); turn++){
        groups.forEach(group => group[turn] && picks.length < limit && picks.push(group[turn]))
    }
    return picks.map(dt => dt.row.name)
}

/**
 * The main ingredients that are good in a phase, without the ones that the body numbers or allergies of the user speak against
 *
 * @param {function} check - Of useBodyCheck. Without it nothing is picked, because nobody knows if it is safe
 * @returns {Array} Each rule of the phase with its picks. "avoided" has what was left out, and because of which number
 */
export const getPhaseFoods = ({ rows, rules, phase, check }) => {
    const phase_rules = rules.filter(rule => rule.phase === phase)
    const getTraits = (effect) => phase_rules.filter(rule => rule.effect === effect).map(rule => rule.trait)
    const [good, limit] = [getTraits('good'), getTraits('limit')]
    const has = (row, traits) => traits.filter(trait => row.traits?.includes(trait)).length

    return phase_rules.map(rule => {
        const items = rows.filter(row => row.traits?.includes(rule.trait)).map(row => ({ row }))
        if(rule.effect === 'limit') return { ...rule, picks: pickVaried(items, max_example), avoided: null }
        if(!check) return { ...rule, picks: [], avoided: null }

        const checked = items.map(({ row }) => ({ row, result: check(row.name) }))
        // Good for more than one reason comes first
        const fit = checked
            .filter(({ row, result }) => ['safe', 'empty'].includes(result.level) && has(row, [...limit, ...unpicked_traits]) === 0)
            .map(dt => ({ ...dt, score: has(dt.row, good) + dt.result.reasons.length }))
            .sort((a, b) => b.score - a.score)
        const bad = ['prohibited', 'warning'].flatMap(level => checked.filter(dt => dt.result.level === level))

        return {
            ...rule,
            picks: pickVaried(fit, max_pick),
            avoided: bad.length === 0 ? null : {
                names: bad.slice(0, max_avoided).map(dt => dt.row.name),
                more: Math.max(0, bad.length - max_avoided),
                because: [...new Set(bad.map(dt => dt.result.reasons[0].title))].slice(0, 2)
            }
        }
    })
}

// A phase is not an illness, so it only gives a tip and never changes the level. "Good" is left out when the body says something else
export const getPhaseTips = ({ rules, phase, traits, level }) => rules.filter(rule => 
    rule.phase === phase && traits?.includes(rule.trait) && (rule.effect === 'limit' || ['safe', 'empty'].includes(level))
)

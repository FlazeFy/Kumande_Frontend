import { getLocalDay, parseUTCDatetime } from '../helpers/date.js'
import { getDayPhase } from '../helpers/haid.js'
import { countIngredients, hasTrait } from './meals.js'

const hour = 3600000
// The same symptom again within this time is still the same episode
const episode_gap = 4 * hour
export const min_episode = 3
const min_other_meal = 5
// Sources for a trigger food : it comes before the symptom more than half of the time (migraine diaries)
const min_risk = 0.5
const min_ratio = 2
const max_chance = 0.02
const max_suspect = 3
const min_phase_share = 0.75
const recent_days = 30

export const severities = [{ key: 1, name: 'Mild' }, { key: 2, name: 'Moderate' }, { key: 3, name: 'Severe' }]

// Food that causes the same problem as a group. Three kinds of dairy once each is a pattern, that no single one of them shows
export const trigger_names = {
    dairy: 'Dairy', egg: 'Egg', fish: 'Fish', shellfish: 'Shellfish', gluten: 'Gluten', soy: 'Soy', peanut: 'Peanut', tree_nut: 'Tree nut', sesame: 'Sesame',
    alcohol: 'Alcohol', caffeine: 'Caffeine', saturated_fat: 'Fatty food', high_purine: 'Food with a lot of purines', organ_meat: 'Organ meat', red_meat: 'Red meat', high_fiber: 'Food with a lot of fiber'
}
// The other groups can give a symptom too, but nobody is allergic to fat or fiber
const allergens = ['dairy', 'egg', 'fish', 'shellfish', 'gluten', 'soy', 'peanut', 'tree_nut', 'sesame']

const getLogFactorial = (() => {
    const cache = [0]
    return (n) => {
        for(let i = cache.length; i <= n; i++) cache[i] = cache[i - 1] + Math.log(i)
        return cache[n]
    }
})()
const getLogChoose = (n, k) => getLogFactorial(n) - getLogFactorial(k) - getLogFactorial(n - k)

// How likely it is to see this many or more by chance alone (Fisher's exact test, one side)
export const getChance = (followed, total, other_followed, other_total) => {
    const all_followed = followed + other_followed
    let chance = 0
    for(let i = followed; i <= Math.min(total, all_followed); i++){
        if(all_followed - i > other_total) continue
        chance += Math.exp(getLogChoose(total, i) + getLogChoose(other_total, all_followed - i) - getLogChoose(total + other_total, all_followed))
    }
    return Math.min(1, chance)
}

const getEpisodes = (items, summary) => {
    const episodes = []
    items.forEach(dt => {
        const last = episodes[episodes.length - 1]
        if(last && dt.time - last.end < episode_gap) last.end = dt.time
        else episodes.push({ time: dt.time, end: dt.time, day: dt.day, phase: summary ? getDayPhase(summary, dt.day) : null })
    })
    return episodes
}

// The symptom comes back in the same phase, in more than one cycle. Then the cycle can be the reason, and not the food
const getPhasePattern = (episodes, first_day, summary) => {
    if(!summary) return null
    const days = [...new Map(episodes.filter(dt => dt.phase).map(dt => [dt.day, dt.phase])).values()]
    const names = [...new Set(days.map(phase => phase.name))]

    const all = Array.from({ length: summary.today - first_day + 1 }, (_, idx) => getDayPhase(summary, first_day + idx)).filter(Boolean)
    const found = names
        .map(name => {
            const own = days.filter(phase => phase.name === name)
            return { name, total: own.length, all: days.length, cycles: new Set(own.map(phase => phase.cycle.start)).size, usual: all.filter(phase => phase.name === name).length / all.length }
        })
        .find(dt => dt.total >= min_episode && dt.cycles >= 2 && dt.total / dt.all >= min_phase_share && dt.total / dt.all >= dt.usual * 1.5)
    return found ? { name: found.name, total: found.total, all: found.all } : null
}

const getSuspects = ({ symptom, episodes, meals, now }) => {
    const limit = symptom.hours * hour
    const isBefore = (meal, episode) => meal.time <= episode.time && episode.time - meal.time <= limit
    // A meal that was just eaten can still give a symptom, so it says nothing yet
    const rows = meals
        .map(meal => ({ meal, episodes: episodes.filter(episode => isBefore(meal, episode)) }))
        .filter(dt => dt.episodes.length > 0 || dt.meal.time + limit < now)

    const getSuspect = (name, isExposed) => {
        const own = rows.filter(dt => isExposed(dt.meal))
        const others = rows.filter(dt => !isExposed(dt.meal))
        const followed = own.filter(dt => dt.episodes.length > 0).length
        const other_followed = others.filter(dt => dt.episodes.length > 0).length
        const total_episode = new Set(own.flatMap(dt => dt.episodes)).size
        const suspect = { name, total: own.length, followed, other_total: others.length, other_followed, chance: getChance(followed, own.length, other_followed, others.length), meals: own.map(dt => dt.meal) }

        return total_episode >= min_episode && others.length >= min_other_meal && followed / own.length >= min_risk
            && followed / own.length >= min_ratio * other_followed / others.length && suspect.chance <= max_chance ? suspect : null
    }

    const names = countIngredients(rows.map(dt => dt.meal)).filter(dt => dt.total >= min_episode).map(dt => dt.name)
    const foods = names.map(name => getSuspect(name, meal => meal.ingredients.some(row => row.name === name))).filter(Boolean)
    const groups = symptom.traits
        .map(trait => {
            const suspect = getSuspect(trigger_names[trait], meal => hasTrait(meal, [trait]))
            return suspect && { ...suspect, trait, foods: countIngredients(suspect.meals, row => row.traits?.includes(trait)) }
        })
        // A group with one food in it is only that food
        .filter(group => group && group.foods.length > 1 && group.followed > (foods.find(dt => dt.name === group.foods[0].name)?.followed ?? 0))
    const single = foods.filter(dt => !groups.some(group => group.foods.some(food => food.name === dt.name)))

    return [...groups, ...single]
        .sort((a, b) => a.chance - b.chance || b.followed - a.followed)
        .slice(0, max_suspect)
        .map(({ meals: _, ...dt }) => dt)
}

/**
 * What the diary says about each symptom of the user. Only patterns, because a diary can't prove a cause
 *
 * @param {Array} tokens - The kinds of symptom, with the hours in which food can be the reason (null when food is not searched)
 * @param {Array} rules - Which body number can go together with a symptom
 * @param {function} isKnown - If the food of a suspect is already in the allergies
 */
export const getSymptomPatterns = ({ symptoms, tokens, rules, meals, readings, summary, today, now, isKnown = () => false }) => {
    const items = symptoms
        .map(dt => ({ ...dt, time: parseUTCDatetime(dt.started_at).getTime(), day: getLocalDay(dt.started_at) }))
        .filter(dt => dt.day !== null && dt.time <= now)
        .sort((a, b) => a.time - b.time)
    if(items.length === 0) return []
    // Before the diary started nobody knows if a meal gave a symptom, so those meals can't be called fine
    const first = items[0]

    return tokens
        .map(symptom => {
            const own = items.filter(dt => dt.symptom === symptom.key)
            if(own.length === 0) return null

            const episodes = getEpisodes(own, summary)
            const last = own[own.length - 1]
            const phase = getPhasePattern(episodes, first.day, summary)
            const is_enough = symptom.hours !== null && episodes.length >= min_episode
            // Compared within the phase, otherwise the food of those days gets the blame for the phase
            const isInPhase = (day) => !phase || getDayPhase(summary, day)?.name === phase.name
            const suspects = is_enough ? getSuspects({ 
                symptom, now, 
                episodes: episodes.filter(dt => isInPhase(dt.day)), 
                meals: meals.filter(meal => meal.time >= first.time - symptom.hours * hour && isInPhase(meal.day)) 
            }) : []

            return {
                key: symptom.key, name: symptom.name, total: episodes.length, last,
                urgent: symptom.urgent, is_urgent: Boolean(symptom.urgent), is_searched: symptom.hours !== null,
                is_recent: today - last.day <= recent_days,
                need: symptom.hours === null ? 0 : Math.max(0, min_episode - episodes.length),
                phase, 
                suspects: suspects.map(dt => ({ ...dt, is_known: isKnown(dt), is_allergy: symptom.is_allergy && (!dt.trait || allergens.includes(dt.trait)) })),
                links: rules
                    .filter(rule => rule.symptom === symptom.key && rule.status.includes(readings[rule.metric]?.status))
                    .map(rule => {
                        const { metric, text, status } = readings[rule.metric]
                        return { metric: rule.metric, level: rule.level, title: `${metric.name} ${text}, ${status}`, text: rule.text }
                    })
                    // The same advice for two numbers is shown once
                    .filter((dt, idx, all) => all.findIndex(other => other.text === dt.text) === idx)
            }
        })
        .filter(Boolean)
        .sort((a, b) => b.is_urgent - a.is_urgent || b.suspects.length - a.suspects.length || b.last.time - a.last.time)
}

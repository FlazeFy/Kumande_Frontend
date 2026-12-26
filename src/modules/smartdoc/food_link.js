import { getReadings } from '../body/metric.js'
import { getLocalDay } from '../helpers/date.js'
import { countIngredients, hasTrait } from './meals.js'

const high = ['Pre-High', 'High', 'Very High', 'Prediabetes', 'Diabetes', 'Overweight', 'Obesity']
const low = ['Low', 'Very Low', 'Slightly Low', 'Underweight']

// How many days of food are behind a number. HbA1c and hemoglobin follow about 3 months, blood sugar only the last days.
// Sources : feeding studies on cholesterol (2 to 8 weeks), DASH-Sodium (4 weeks), low purine diets (1 to 2 weeks)
export const food_days = {
    blood_pressure: 30, heart_rate: 2, blood_glucose: 7, blood_glucose_after_meal: 1, hba1c: 90, cholesterol: 30, ldl: 30, triglyceride: 14,
    gout: 14, potassium: 7, hemoglobin: 90, sgpt: 30, waist: 90, bmi: 90
}
const max_needed = 14

export const getTrend = (status) => high.includes(status) ? 'high' : low.includes(status) ? 'low' : null

// Blood is mostly taken in the morning, so the meals of the test day come after it. Only the glucose after a meal is about that day
const getRange = (key, day) => {
    const days = food_days[key]
    return days === 1 ? { from: day, to: day, days } : { from: day - days, to: day - 1, days }
}

const countMeals = ({ meals, rules, key, day, first_day }) => {
    const range = getRange(key, day)
    const found = meals.filter(meal => meal.day >= range.from && meal.day <= range.to)
    const logged = new Set(found.map(meal => meal.day)).size
    const needed = Math.min(max_needed, Math.ceil(range.days / 3))

    const getGroup = (effect) => {
        const group_rules = rules.filter(rule => rule.effect === effect)
        const traits = group_rules.map(rule => rule.trait)
        const items = found.filter(meal => hasTrait(meal, traits))
        return {
            total: items.length,
            foods: countIngredients(items, row => row.traits?.some(trait => traits.includes(trait))),
            // Only the reasons of what was really eaten. The same reason for two traits is shown once
            reasons: [...new Set(group_rules.filter(rule => effect === 'better' || items.some(meal => hasTrait(meal, [rule.trait]))).map(rule => rule.reason))],
            has_rule: group_rules.length > 0
        }
    }

    return {
        ...range, total: found.length, logged, needed,
        state: range.from < first_day ? 'old' : logged < needed ? 'few' : 'ready',
        worse: getGroup('worse'), better: getGroup('better')
    }
}

/**
 * The meals in the days before each number that is not normal. They may be linked to it, but this is never a proof
 *
 * @param {Array} tests - Rows of the body history, to compare with the test before
 * @param {number} first_day - The first day that the meals are loaded for
 * @returns {Array} state is ready, few (not enough logged days), old (before the loaded meals), or no_food (food is not the usual reason)
 */
export const getFoodLinks = ({ rules, readings, meals, tests = [], gender, first_day }) => {
    const older = tests.map(dt => ({ day: getLocalDay(dt.test_date ?? dt.created_at), readings: getReadings({ ...dt, gender }) }))

    return Object.entries(readings)
        .map(([key, reading]) => {
            const trend = getTrend(reading.status)
            const day = getLocalDay(reading.tested_at)
            if(!trend) return null

            const own_rules = rules.filter(rule => rule.metric === key && rule.trend === trend)
            const link = { key, reading, day, trend }
            if(own_rules.length === 0) return { ...link, state: 'no_food' }
            if(day === null) return { ...link, state: 'old' }

            const count = countMeals({ meals, rules: own_rules, key, day, first_day })
            const before = older.filter(dt => dt.day !== null && dt.day < day && dt.readings[key]).sort((a, b) => b.day - a.day)[0]
            // The same meals can't explain two tests, so a test that is too close is shown without its meals
            const before_count = before && before.day < count.from ? countMeals({ meals, rules: own_rules, key, day: before.day, first_day }) : null

            return { 
                ...link, ...count, 
                previous: before ? { day: before.day, reading: before.readings[key], count: before_count?.state === 'ready' ? before_count : null } : null
            }
        })
        .filter(Boolean)
        // The most serious number first, and the ones that food says nothing about last
        .sort((a, b) => (a.state === 'no_food') - (b.state === 'no_food') || (b.reading.tone === 'danger') - (a.reading.tone === 'danger'))
}

import { findIngredient } from '../ingredient/match_ingredient.js'
import { getMealIngredients } from './meals.js'

const week_days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const levels = ['prohibited', 'warning', 'unknown', 'empty', 'safe']
const total_day = 7
const max_swap = 3
// Something that takes the same place in a meal
const swap_groups = [
    ['Poultry', 'Red Meat', 'Processed Meat', 'Offal', 'Fish', 'Seafood', 'Egg', 'Soy and Legume'],
    ['Grain and Starch', 'Noodle and Pasta', 'Bread and Dough'],
    ['Vegetable', 'Leafy Green', 'Mushroom and Seaweed'],
    ['Fruit', 'Sweet']
]
// Can be fine to eat, but not something to suggest
const unpicked_traits = ['organ_meat', 'alcohol', 'high_sugar', 'sugary_drink', 'high_sodium']

export const getWeekDay = (day) => week_days[new Date(day * 86400000).getUTCDay()]

/**
 * What can take the place of an ingredient that doesn't fit. What the user already eats comes first
 *
 * @param {function} check - Of useBodyCheck
 * @param {Map} eaten - How often the user had each ingredient
 */
export const getSwaps = ({ index, name, day, check, eaten = new Map() }) => {
    const main = findIngredient(index, name)
    if(!main?.category) return []
    const categories = swap_groups.find(group => group.includes(main.category)) ?? [main.category]

    return index.rows
        .filter(row => row !== main && categories.includes(row.category) && row.traits && !row.traits.some(trait => unpicked_traits.includes(trait)))
        .map(row => ({ row, result: check(row.name, '', day) }))
        .filter(({ result }) => result.level === 'safe' && !result.tips.some(dt => dt.effect === 'limit'))
        .map(({ row, result }) => ({ name: row.name, is_same: row.category === main.category, eaten: eaten.get(row.name) ?? 0, good: result.tips.length + result.reasons.length }))
        .sort((a, b) => b.eaten - a.eaten || b.good - a.good || b.is_same - a.is_same)
        .slice(0, max_swap)
        .map(dt => dt.name)
}

/**
 * The scheduled meals of today and the 6 days after it, each checked for its own day. So the haid phase of that day counts too
 *
 * @param {Array} schedule - Rows of the API, one for each time of the week
 * @param {string} now - The time as HH:mm. A meal of today that is already over is left out
 * @returns {Array} The days with a meal. level is the worst of the ingredients
 */
export const getPlan = ({ schedule, index, today, now, check, eaten }) => Array.from({ length: total_day }, (_, idx) => today + idx)
    .map(day => ({
        day,
        meals: schedule
            .filter(dt => dt.day === getWeekDay(day) && !(day === today && dt.time < now))
            .sort((a, b) => a.time.localeCompare(b.time))
            .map(dt => {
                const ingredients = getMealIngredients(index, dt.main_ing, dt.consume_name)
                // An allergy in the name of the meal is part of every check, so only the first one looks at the name
                const results = ingredients.map((row, idx) => check(row.name, idx === 0 ? dt.consume_name : '', day))
                    .sort((a, b) => levels.indexOf(a.level) - levels.indexOf(b.level))
                const result = results[0] ?? null
                const level = result?.level ?? 'unknown'
                // Another ingredient doesn't help when the problem is somewhere else in the meal
                const is_own = result && ['prohibited', 'warning'].includes(check(result.name, '', day).level)

                return {
                    key: `${dt.id}_${dt.day}_${dt.time}`, name: dt.consume_name, slug: dt.slug_name, category: dt.category, time: dt.time,
                    level, result,
                    tips: results.flatMap(item => item.tips).filter((item, idx, all) => item.effect === 'limit' && all.findIndex(other => other.trait === item.trait) === idx),
                    swaps: is_own ? getSwaps({ index, name: result.name, day, check, eaten }) : []
                }
            })
    }))
    .filter(dt => dt.meals.length > 0)

import { detectIngredients, findIngredient } from '../ingredient/match_ingredient.js'
import { getLocalDay, parseUTCDatetime } from '../helpers/date.js'

// The main ingredients, and the ones in the name of the meal. "Nasi goreng udang" with rice as its main ingredient also has shrimp
export const getMealIngredients = (index, main_ing, consume_name) => {
    const mains = [main_ing].flat().filter(name => typeof name === 'string' && name.trim() !== '')
        .map(name => findIngredient(index, name) ?? { name: name.trim(), traits: null })
    return [...new Map([...mains, ...detectIngredients(index, consume_name)].map(row => [row.name, row])).values()]
}

// The meals of the API from the oldest to the newest, each with its local day and ingredients
export const getMeals = (rows, index) => rows
    .map(dt => ({
        id: dt.id,
        slug: dt.slug_name,
        name: dt.consume_name,
        type: dt.consume_type,
        calorie: Number(dt.calorie) || 0,
        // Undefined when the API doesn't send it, and null for a meal without a payment
        price: dt.price === undefined || dt.price === null ? dt.price : Number(dt.price),
        time: parseUTCDatetime(dt.consume_at).getTime(),
        day: getLocalDay(dt.consume_at),
        ingredients: getMealIngredients(index, dt.main_ing, dt.consume_name)
    }))
    .filter(dt => dt.day !== null)
    .sort((a, b) => a.time - b.time)

export const hasTrait = (meal, traits) => meal.ingredients.some(row => row.traits?.some(trait => traits.includes(trait)))

// [{ name: 'Beef', total: 4 }], the most eaten first. One meal counts once for each of its ingredients
export const countIngredients = (meals, is_counted = () => true) => {
    const totals = new Map()
    meals.forEach(meal => meal.ingredients.filter(is_counted).forEach(row => totals.set(row.name, (totals.get(row.name) ?? 0) + 1)))
    return [...totals].map(([name, total]) => ({ name, total })).sort((a, b) => b.total - a.total)
}

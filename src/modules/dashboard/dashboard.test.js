import test from 'node:test'
import assert from 'node:assert/strict'
import { getTimezoneQuery } from '../helpers/date.js'
import { toDay } from '../helpers/haid.js'
import { createIndex } from '../ingredient/match_ingredient.js'
import { getMeals } from '../smartdoc/meals.js'
import { getCalorie, getDayCalories, getDayMeals, getReminders, getStreak, getTopIngredients } from './summary.js'

// The day of the user is 7 hours ahead of the API
process.env.TZ = 'Asia/Jakarta'
const today = toDay('2026-12-27')
const index = createIndex([{ name: 'Beef', aliases: ['daging sapi'], dishes: [], traits: [] }, { name: 'Rice', aliases: ['nasi'], dishes: [], traits: [] }])
const meal = (day, more = {}) => ({ day: today - day, calorie: 100, ingredients: [], ...more })

test('an early breakfast belongs to the day of the user', () => {
    const meals = getMeals([
        // 27 December, 06:30 in Jakarta
        { id: 'a', consume_name: 'Nasi uduk', consume_at: '2026-12-26 23:30:00', calorie: '450', main_ing: ['Rice'], price: '12000' },
        { id: 'b', consume_name: 'Soto', consume_at: '2026-12-26T16:00:00.000000Z', calorie: 300, main_ing: ['Beef'], price: null },
        { id: 'c', consume_name: 'Rendang', consume_at: '2026-12-27 05:00:00', calorie: 600, main_ing: ['Beef'] }
    ], index)

    assert.deepEqual(getDayMeals(meals, today).map(dt => dt.id), ['a', 'c'])
    assert.equal(getCalorie(getDayMeals(meals, today)), 1050)
    assert.deepEqual(getDayCalories(meals), { [today]: 1050, [today - 1]: 300 })
    // Free is not the same as unknown
    assert.deepEqual(meals.map(dt => dt.price), [null, 12000, undefined])
})

test('the days in a row', () => {
    const getFor = (...days) => {
        const { current, best, is_today } = getStreak(days.map(day => meal(day)), today)
        return [current, best, is_today]
    }
    assert.deepEqual(getFor(), [0, 0, false])
    assert.deepEqual(getFor(0), [1, 1, true])
    assert.deepEqual(getFor(0, 0, 1, 2, 5, 6, 7, 8), [3, 4, true])
    // The day is not over yet, so it is not lost
    assert.deepEqual(getFor(1, 2), [2, 2, false])
    assert.deepEqual(getFor(2, 3), [0, 2, false])
    // A meal that is planned for tomorrow doesn't count
    assert.deepEqual(getFor(-1), [0, 0, false])
    assert.deepEqual(getStreak([meal(0), meal(6), meal(7)], today).strip.map(dt => dt.is_filled), [true, false, false, false, false, false, true])
})

test('the most eaten ingredients of the last 30 days', () => {
    const [beef, rice] = [{ name: 'Beef' }, { name: 'Rice' }]
    const meals = [meal(0, { ingredients: [rice, beef] }), meal(3, { ingredients: [rice] }), meal(29, { ingredients: [rice] }), meal(30, { ingredients: [beef] }), meal(31, { ingredients: [beef] }), meal(4)]
    assert.deepEqual(getTopIngredients(meals, today), [{ name: 'Rice', total: 3, share: 100 }, { name: 'Beef', total: 1, share: 33 }])
    assert.deepEqual(getTopIngredients([], today), [])
})

test('the reminders that are on, the next one first', () => {
    const rows = [
        { id_rel_reminder: '1', reminder_name: 'Drink', reminder_type: 'Every Day', reminder_context: [{ time: '07:00' }], next_at: '2026-12-28T00:00:00.000000Z' },
        { id_rel_reminder: '2', reminder_name: 'Test', reminder_type: 'Once', reminder_context: [{ time: '2027-01-02' }], next_at: '2027-01-02T01:00:00.000000Z' },
        { id_rel_reminder: '3', reminder_name: 'Lunch', reminder_type: 'Every Day', reminder_context: [{ time: '12:00' }], next_at: '2026-12-27T05:00:00.000000Z' },
        { id_rel_reminder: '4', reminder_name: 'Sent', reminder_type: 'Once', reminder_context: [{ time: '2026-12-01' }], next_at: null },
        { id_rel_reminder: null, reminder_name: 'Off', reminder_type: 'Every Day', reminder_context: [], next_at: null }
    ]
    assert.deepEqual(getReminders(rows, today).map(dt => [dt.name, dt.text]), [['Lunch', 'Today, 12:00'], ['Drink', 'Tomorrow, 07:00'], ['Test', 'Sat, Jan 2, 08:00']])
    // An API without next_at
    const older = rows.map(({ next_at, ...dt }) => dt)
    assert.deepEqual(getReminders(older, today).map(dt => dt.text), ['Every Day, 07:00', 'Once, 2027-01-02', 'Every Day, 12:00', 'Once, 2026-12-01'])
    assert.equal(getReminders([{ id_rel_reminder: '1', reminder_name: 'A', reminder_type: 'Every Week', reminder_context: null }], today)[0].text, 'Every Week')
})

test('a request sends the timezone of the user', () => {
    assert.equal(getTimezoneQuery(), 'timezone=%2B07%3A00')
    assert.equal(new URLSearchParams(getTimezoneQuery()).get('timezone'), '+07:00')
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { checkIngredient } from '../body/check_ingredient.js'
import { getCycleAlerts } from '../body/haid_relation.js'
import { getReadings, metrics } from '../body/metric.js'
import { getDayPhase, getHaidSummary, toDate, toDay } from '../helpers/haid.js'
import { createIndex } from '../ingredient/match_ingredient.js'
import { getBriefing, getLinkText, joinNames } from './briefing.js'
import { food_days, getFoodLinks, getTrend } from './food_link.js'
import { getMealIngredients, getMeals } from './meals.js'
import { getPlan, getSwaps, getWeekDay } from './plan_check.js'
import { getChance, getSymptomPatterns } from './symptom_pattern.js'

const read = (name) => JSON.parse(readFileSync(new URL(`../../design_token/variable/${name}.json`, import.meta.url), 'utf8'))
const rows = read('main_ingredient')
const body_rules = read('body_rule')
const number_rules = read('number_food_rule')
const tokens = read('symptom')
const symptom_rules = read('symptom_metric_rule')
const index = createIndex(rows)
const traits = new Set(rows.flatMap(row => row.traits))
const today = toDay('2026-12-26')

// Local times, like the ones of a user in any timezone
const at = (day, hour = 12) => {
    const [year, month, date] = toDate(day).split('-').map(Number)
    return new Date(year, month - 1, date, hour).toISOString()
}
const meal = (day, main_ing, consume_name = 'Makan', hour = 12) => ({ id: `${day}_${hour}_${main_ing}`, slug_name: 'meal', consume_name, main_ing: [main_ing].flat(), consume_at: at(day, hour) })
const mealsOf = (items) => getMeals(items, index)
const readingsOf = (body, tested_at = {}) => getReadings({ gender: 'female', ...body, tested_at: Object.fromEntries(Object.keys(body).map(key => [key, tested_at[key] ?? '2026-12-20'])) })
const checkOf = (body = {}, allergies = []) => (name, consume_name) => checkIngredient({ index, rules: body_rules, readings: readingsOf(body), allergies, name, consume_name })
const times = (total, get) => Array.from({ length: total }, (_, idx) => get(idx))

test('every rule can be reached', () => {
    const seen = new Set()
    for(const rule of number_rules){
        assert.deepEqual(Object.keys(rule), ['metric', 'trend', 'trait', 'effect', 'reason'])
        const metric = metrics.find(dt => dt.key === rule.metric)
        const statuses = rule.metric === 'blood_pressure' ? ['High'] : metric.ranges.female.map(([, name]) => name)
        assert.ok(statuses.some(name => getTrend(name) === rule.trend), `${rule.metric} is never ${rule.trend}`)
        assert.ok(traits.has(rule.trait) && ['worse', 'better'].includes(rule.effect) && food_days[rule.metric] > 0, `${rule.metric} ${rule.trait}`)
        const key = `${rule.metric},${rule.trend},${rule.trait}`
        assert.ok(!seen.has(key), `${key} is in the list twice`)
        seen.add(key)
    }
    for(const metric of metrics.filter(dt => dt.ranges)) for(const [, status] of metric.ranges.female) assert.ok(getTrend(status) || ['Normal', 'Healthy Weight'].includes(status), status)

    assert.equal(new Set(tokens.map(dt => dt.key)).size, tokens.length)
    for(const token of tokens){
        assert.ok(token.traits.every(trait => traits.has(trait)) && (token.hours > 0 || (token.hours === null && token.traits.length === 0)), token.key)
    }
    for(const rule of symptom_rules){
        const metric = metrics.find(dt => dt.key === rule.metric)
        const statuses = rule.metric === 'blood_pressure' ? ['Low', 'High', 'Very High'] : metric.ranges.female.map(([, name]) => name)
        assert.ok(tokens.some(dt => dt.key === rule.symptom) && ['watch', 'doctor'].includes(rule.level), rule.symptom)
        assert.ok(rule.status.every(name => statuses.includes(name)), `${rule.metric} ${rule.status}`)
    }
})

test('a meal has its main ingredients and the ones in its name', () => {
    const names = (main_ing, name) => getMealIngredients(index, main_ing, name).map(row => row.name)
    assert.deepEqual(names(['Rice'], 'Nasi goreng udang'), ['Rice', 'Shrimp'])
    assert.deepEqual(names(['ayam'], 'Makan siang'), ['Chicken'])
    assert.deepEqual(names([], 'Sate kambing').includes('Lamb') || names([], 'Sate kambing').includes('Goat'), true)
    assert.deepEqual([names(null, 'Makan'), names(['Secret sauce'], 'Makan')], [[], ['Secret sauce']])

    const [first, second] = mealsOf([meal(today, 'Beef'), meal(today - 1, 'Rice', 'Makan', 23)])
    assert.deepEqual([first.day, second.day], [today - 1, today])
    assert.equal(mealsOf([{ ...meal(today, 'Beef'), consume_at: null }]).length, 0)
})

const linkOf = (key, value, meals, options = {}) => getFoodLinks({ rules: number_rules, readings: readingsOf({ [key]: value }, options.tested_at), meals: mealsOf(meals), first_day: today - 199, gender: 'female', ...options })[0]
const test_day = toDay('2026-12-20')

test('a number is linked to the meals before the test, and not after it', () => {
    const link = linkOf('gout', 7.8, [
        ...times(10, idx => meal(test_day - 1 - idx, idx < 3 ? 'Beef' : idx === 3 ? 'Shrimp' : 'Tofu')),
        // The test day, the days after it, and before the 14 days
        meal(test_day, 'Beef liver'), meal(test_day + 2, 'Beef liver'), meal(test_day - 15, 'Beef liver')
    ])
    assert.deepEqual([link.state, link.total, link.logged, link.worse.total, link.days], ['ready', 10, 10, 4, 14])
    assert.deepEqual(link.worse.foods, [{ name: 'Beef', total: 3 }, { name: 'Shrimp', total: 1 }])
    assert.equal(link.worse.reasons.length, 2)
    assert.equal(getLinkText(link), '4 of 10 meals in the 14 days before the test can raise it, mostly Beef and Shrimp.')

    // The glucose after a meal is about the food of that day
    const after = linkOf('blood_glucose_after_meal', 180, [meal(test_day, 'Rice'), meal(test_day - 1, 'Soda')])
    assert.deepEqual([after.state, after.total, after.worse.foods[0].name], ['ready', 1, 'Rice'])
    assert.match(getLinkText(after), /^1 of 1 meal on the day of the test can raise it/)
})

test('a low number asks for what was missing', () => {
    const link = linkOf('hemoglobin', 11, times(20, idx => meal(test_day - 1 - idx, idx < 2 ? 'Spinach' : 'Rice')))
    assert.deepEqual([link.state, link.trend, link.better.total, link.worse.total], ['ready', 'low', 2, 0])
    assert.match(getLinkText(link), /^2 of 20 meals .* can help to raise it\.$/)
    assert.match(getLinkText(linkOf('gout', 7.8, times(10, idx => meal(test_day - 1 - idx, 'Tofu')))), /^None of the 10 meals/)
})

test('without enough meals nothing is said about the food', () => {
    assert.equal(linkOf('ldl', 170, times(9, idx => meal(test_day - 1 - idx, 'Butter'))).state, 'few')
    assert.equal(linkOf('ldl', 170, times(10, idx => meal(test_day - 1 - idx, 'Butter'))).state, 'ready')
    // Many meals on one day are still one day
    assert.equal(linkOf('ldl', 170, times(12, idx => meal(test_day - 1, 'Butter', 'Makan', idx))).state, 'few')
    assert.equal(linkOf('hba1c', 7, [], { tested_at: { hba1c: '2026-08-01' } }).state, 'old')
    // Potassium in food is bad for weak kidneys, but it doesn't make them weak
    assert.equal(linkOf('egfr', 50, times(10, idx => meal(test_day - 1 - idx, 'Banana'))).state, 'no_food')
    assert.equal(linkOf('gout', 5, times(10, idx => meal(test_day - 1 - idx, 'Beef'))), undefined)
})

test('the test before is compared, but the same meals are never used twice', () => {
    const meals = [...times(10, idx => meal(test_day - 1 - idx, 'Beef')), ...times(10, idx => meal(test_day - 41 - idx, 'Tofu'))]
    const testsOf = (test_date) => ({ tests: [{ test_date: '2026-12-20', gout: 7.8 }, { test_date, gout: 6.1 }] })
    const link = linkOf('gout', 7.8, meals, testsOf(toDate(test_day - 40)))
    assert.deepEqual([link.previous.reading.value, link.previous.count.worse.total, link.previous.count.total], [6.1, 0, 10])
    assert.equal(linkOf('gout', 7.8, meals, testsOf(toDate(test_day - 5))).previous.count, null)
    assert.equal(linkOf('gout', 7.8, meals).previous, null)
})

const schedule = (consume_name, main_ing, day = today, time = '18:00', category = 'Dinner') => ({ id: consume_name, slug_name: 'meal', consume_name, main_ing: [main_ing].flat(), day: getWeekDay(day), category, time })
const planOf = (items, body, allergies, now = '08:00', eaten) => getPlan({ schedule: items, index, today, now, check: checkOf(body, allergies), eaten })

test('the plan has the next 7 days, without what is already over', () => {
    assert.equal(getWeekDay(today), 'Sat')
    const plan = planOf([schedule('Sarapan', 'Tofu', today, '07:00', 'Breakfast'), schedule('Makan malam', 'Tofu'), schedule('Makan siang', 'Tofu', today + 6, '12:00', 'Lunch')], { gout: 5 })
    assert.deepEqual(plan.map(dt => [dt.day - today, dt.meals.map(item => item.name)]), [[0, ['Makan malam']], [6, ['Makan siang']]])
    assert.deepEqual(planOf([], { gout: 5 }), [])
})

test('a planned meal gets the worst answer of its ingredients', () => {
    const level = (item, body, allergies) => planOf([item], body, allergies)[0].meals[0].level
    assert.equal(level(schedule('Makan', ['Tofu', 'Beef liver']), { gout: 8 }), 'prohibited')
    assert.equal(level(schedule('Makan', 'Tofu'), { gout: 5 }), 'safe')
    assert.equal(level(schedule('Makan', 'Tofu'), {}), 'empty')
    assert.equal(level(schedule('Makan', []), { gout: 5 }), 'unknown')
    assert.equal(level(schedule('Nasi goreng udang', 'Rice'), { gout: 5 }, ['Udang']), 'prohibited')
})

test('a swap fits the user, and what they already eat comes first', () => {
    const check = checkOf({ gout: 9.5 }, ['kedelai'])
    const swaps = getSwaps({ index, name: 'Beef liver', check, eaten: new Map([['Egg', 5], ['Shrimp', 9], ['Tofu', 9]]) })
    assert.equal(swaps[0], 'Egg')
    assert.equal(swaps.length, 3)
    for(const [name, body] of [['Beef liver', { gout: 9.5 }], ['Soda', { hba1c: 7 }], ['Rice', { blood_glucose: 130 }], ['Salted fish', { blood_pressure: '185/110' }], ['Butter', { ldl: 195 }]]){
        for(const swap of getSwaps({ index, name, check: checkOf(body) })) assert.equal(checkOf(body)(swap).level, 'safe', `${name} to ${swap}`)
    }
    // Other rice doesn't help when the shrimp is the problem
    assert.deepEqual(planOf([schedule('Nasi goreng udang', 'Rice')], { gout: 5 }, ['Udang'])[0].meals[0].swaps.filter(name => ['Brown rice', 'Black rice'].includes(name)), [])
    assert.deepEqual(getSwaps({ index, name: 'Something new', check }), [])
})

test('the chance is the one of the exact test', () => {
    // Tea tasting, 3 of 4 right : 17 of 70
    assert.ok(Math.abs(getChance(3, 4, 1, 4) - 17 / 70) < 1e-9)
    assert.ok(Math.abs(getChance(0, 5, 3, 9) - 1) < 1e-9)
    assert.ok(getChance(4, 5, 3, 40) < 0.01)
})

const symptom = (key, day, hour = 14, severity = 2) => ({ id: `${key}_${day}_${hour}`, symptom: key, severity, started_at: at(day, hour), note: null })
const patternsOf = (symptoms, meals, { body = {}, summary = null, isKnown } = {}) => getSymptomPatterns({ symptoms, tokens, rules: symptom_rules, meals: mealsOf(meals), readings: readingsOf(body), summary, today, now: new Date(at(today, 20)).getTime(), isKnown })
// One meal a day for 40 days, with something else on some days
const diary = (special, base = 'Rice') => times(40, idx => meal(today - 40 + idx, special[idx] ?? base))

test('a food that often comes before a symptom is found', () => {
    const shrimp = { 2: 'Shrimp', 9: 'Shrimp', 17: 'Shrimp', 25: 'Shrimp', 33: 'Shrimp' }
    const itching = [2, 9, 17, 25].map(idx => symptom('itching', today - 40 + idx))
    const [pattern] = patternsOf([...itching, symptom('itching', today - 40 + 30)], diary(shrimp))
    assert.deepEqual(pattern.suspects.map(dt => [dt.name, dt.followed, dt.total]), [['Shrimp', 4, 5]])
    assert.deepEqual([pattern.suspects[0].other_followed, pattern.need, pattern.total], [1, 0, 5])

    // Rice is before every itching too, but it is also there on all the days without one
    assert.deepEqual(patternsOf([2, 9, 17].map(idx => symptom('itching', today - 40 + idx)), diary({}))[0].suspects, [])
    // Too late to be about the meal
    assert.deepEqual(patternsOf([2, 9, 17, 25].map(idx => symptom('itching', today - 40 + idx, 23)), diary(shrimp))[0].suspects, [])
    assert.deepEqual([patternsOf(itching.slice(0, 2), diary(shrimp))[0].need, patternsOf(itching.slice(0, 2), diary(shrimp))[0].suspects], [1, []])
    assert.equal(patternsOf(itching, diary(shrimp), { isKnown: (dt) => dt.name === 'Shrimp' })[0].suspects[0].is_known, true)
})

test('different food of the same kind is found as a group', () => {
    const dairy = { 2: 'Milk', 9: 'Cheese', 17: 'Yogurt', 25: 'Milk' }
    const [pattern] = patternsOf([2, 9, 17, 25].map(idx => symptom('bloating', today - 40 + idx)), diary(dairy))
    assert.deepEqual(pattern.suspects.map(dt => [dt.name, dt.followed, dt.total]), [['Dairy', 4, 4]])
    assert.deepEqual(pattern.suspects[0].foods[0], { name: 'Milk', total: 2 })
})

test('meals before the diary, and symptoms of the same episode, are not counted', () => {
    const old = times(30, idx => meal(today - 100 + idx, 'Shrimp'))
    const itching = [2, 9, 17].map(idx => symptom('itching', today - 40 + idx))
    const [pattern] = patternsOf(itching, [...old, ...diary({ 2: 'Shrimp', 9: 'Shrimp', 17: 'Shrimp' })])
    assert.deepEqual([pattern.suspects[0].name, pattern.suspects[0].total], ['Shrimp', 3])

    assert.equal(patternsOf([symptom('itching', today - 3, 13), symptom('itching', today - 3, 14), symptom('itching', today - 3, 15)], diary({}))[0].total, 1)
    assert.deepEqual(patternsOf([], diary({})), [])
})

// Two luteal phases, the last one is still going
const haid = [{ id: 1, start_date: '2026-10-27', end_date: '2026-10-31' }, { id: 2, start_date: '2026-11-24', end_date: '2026-11-28' }]
const summary = getHaidSummary(haid, '2026-12-21')

test('the cycle is found as a reason, and then food is not blamed for it', () => {
    const days = times(55, idx => toDay('2026-10-28') + idx)
    const luteal = days.filter(day => getDayPhase(summary, day).name === 'luteal')
    // Banana is mostly eaten in the luteal phase. The bloating comes in that phase too, with and without it
    const meals = days.map(day => meal(day, luteal.includes(day) && luteal.indexOf(day) % 3 !== 0 ? 'Banana' : 'Rice'))
    const symptoms = [symptom('headache', days[0]), ...luteal.filter((_, idx) => idx % 5 < 3).map(day => symptom('bloating', day))]
    const bloatingOf = (...args) => patternsOf(...args).find(dt => dt.key === 'bloating')

    assert.deepEqual(bloatingOf(symptoms, meals).suspects.map(dt => dt.name), ['Banana'])
    const { phase, suspects } = bloatingOf(symptoms, meals, { summary })
    assert.deepEqual([phase.name, phase.total === phase.all, suspects], ['luteal', true, []])
    // Most people feel something once in this phase. Only a second cycle makes it a pattern
    assert.equal(bloatingOf(symptoms.slice(0, 5), meals, { summary }).phase, null)
})

test('a symptom is linked to a body number', () => {
    const linksOf = (key, body) => patternsOf([symptom(key, today - 1)], [], { body })[0].links.map(dt => `${dt.level} ${dt.metric}`)
    assert.deepEqual(linksOf('joint_pain', { gout: 8 }), ['doctor gout'])
    assert.deepEqual(linksOf('joint_pain', { gout: 5 }), [])
    assert.deepEqual(linksOf('tiredness', { hemoglobin: 10, hba1c: 7, blood_glucose: 140 }), ['doctor hemoglobin', 'doctor blood_glucose'])
    assert.equal(patternsOf([symptom('tiredness', today - 1), symptom('breathing', today - 9)], [])[0].key, 'breathing')
})

const metric_rules = read('haid_metric_rule')
const briefingOf = ({ body = {}, allergies = [], meals = [], symptoms = [], items = [], phase_food = null } = {}) => {
    const readings = readingsOf(body)
    const check = checkOf(body, allergies)
    const all = mealsOf(meals)
    return getBriefing({
        readings, check, today, phase_food, meals: all,
        alerts: getCycleAlerts({ rules: metric_rules, readings, summary: null }),
        links: getFoodLinks({ rules: number_rules, readings, meals: all, first_day: today - 199, gender: 'female' }),
        plan: planOf(items, body, allergies),
        patterns: patternsOf(symptoms, meals, { body })
    })
}
const titles = (options) => briefingOf(options).items.map(dt => dt.title)

test('the most serious thing comes first, 3 at most', () => {
    const result = briefingOf({
        body: { gout: 7.8, blood_pressure: '185/110', hemoglobin: 7, ldl: 135, potassium: 6.2 }, symptoms: [symptom('breathing', today - 1)],
        meals: times(10, idx => meal(test_day - 1 - idx, 'Beef')), items: [schedule('Rendang', 'Beef')]
    })
    assert.equal(result.items.length, 3)
    assert.ok(result.more > 0)
    assert.match(result.items[0].title, /^Trouble breathing on Dec 25/)
    assert.deepEqual(result.items.slice(1).map(dt => dt.title.split(' ')[0]), ['Blood', 'Potassium'])
    assert.ok(result.items.every(dt => dt.level === 'doctor' && dt.text && dt.action.label && dt.action.href))
})

test('the briefing covers every source, and one number only once', () => {
    assert.deepEqual(titles(), [])
    assert.deepEqual(titles({ body: { gout: 5 } }), [])
    assert.deepEqual(titles({ body: { gout: 7.8 }, meals: times(10, idx => meal(test_day - 1 - idx, 'Beef')) }), ['Gout 7.8 mg/dL, High'])
    assert.deepEqual(titles({ body: { hemoglobin: 7 }, symptoms: [symptom('tiredness', today - 1)] }), ['Hemoglobin 7 g/dL, Very Low'])
    assert.deepEqual(titles({ body: { gout: 7.8 } }), ['Gout 7.8 mg/dL, High'])
    // This advice is for everyone, so it must not send someone without a haid to the haid page
    assert.equal(briefingOf({ body: { hemoglobin: 7 } }).items[0].action.href, '/medstory/mybody')
    assert.deepEqual(titles({ body: { gout: 5 }, items: [schedule('Rendang', 'Beef')] }), [])
    assert.deepEqual(titles({ body: { gout: 9.5 }, items: [schedule('Ati ampela', 'Beef liver')] }), ['Gout 9.5 mg/dL, Very High', "1 planned meal you shouldn't have"])
    assert.match(briefingOf({ allergies: ['Udang'], meals: [meal(today - 2, 'Rice', 'Nasi goreng udang')] }).items[0].text, /^You had Nasi goreng udang on Dec 24\. Shrimp is/)
    assert.deepEqual(titles({ allergies: ['Udang'], meals: [meal(today - 20, 'Shrimp')] }), [])

    const shrimp = { 2: 'Shrimp', 9: 'Shrimp', 17: 'Shrimp', 25: 'Shrimp' }
    const symptoms = [2, 9, 17, 25].map(idx => symptom('itching', today - 40 + idx))
    assert.deepEqual(titles({ symptoms, meals: diary(shrimp) }), ['Itching or rash after Shrimp'])
    assert.match(titles({ phase_food: { title: 'Iron', reason: 'You lose iron now.', picks: ['Spinach', 'Tofu'] } })[0], /^Iron is good for you/)
    assert.equal(joinNames(['A', 'B', 'C']), 'A, B and C')
})

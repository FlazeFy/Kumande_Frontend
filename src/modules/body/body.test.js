import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createIndex } from '../ingredient/match_ingredient.js'
import { checkIngredient } from './check_ingredient.js'
import { getReadings, getTestData, input_metrics, metric_groups, metrics } from './metric.js'
import { getCycleAlerts, getPhaseFoods, getReadingNotes } from './haid_relation.js'
import { getDayPhase, getHaidSummary, phase_order, toDay } from '../helpers/haid.js'
import { getLocalDay } from '../helpers/date.js'

const read = (name) => JSON.parse(readFileSync(new URL(`../../design_token/variable/${name}.json`, import.meta.url), 'utf8'))
const rows = read('main_ingredient')
const rules = read('body_rule')
const index = createIndex(rows)
const status = (key, value, gender = 'male') => getReadings({ gender, [key]: value })[key]?.status
const check = (name, body = {}, allergies = [], consume_name = '') => checkIngredient({ index, rules, readings: getReadings({ gender: 'male', ...body }), allergies, name, consume_name })
const healthy = { blood_pressure: '115/75', blood_glucose: 90, gout: 5, cholesterol: 170 }

test('every rule can be reached', () => {
    const traits = new Set(rows.flatMap(row => row.traits))
    const pressure = ['Low', 'Normal', 'Pre-High', 'High', 'Very High']
    const seen = new Set()

    for(const rule of rules){
        assert.deepEqual(Object.keys(rule), ['metric', 'status', 'trait', 'level', 'reason'])
        const metric = metrics.find(dt => dt.key === rule.metric)
        const statuses = rule.metric === 'blood_pressure' ? pressure : [...metric.ranges.male, ...metric.ranges.female].map(([, name]) => name)
        assert.ok(statuses.includes(rule.status), `${rule.metric} has no "${rule.status}"`)
        assert.ok(traits.has(rule.trait), rule.trait)
        assert.ok(['safe', 'warning', 'prohibited'].includes(rule.level) && rule.reason.endsWith('.') && rule.reason.length <= 255)
        const key = [rule.metric, rule.status, rule.trait].join()
        assert.ok(!seen.has(key), `${key} is in the list twice`)
        seen.add(key)
    }
    for(const row of rows) assert.equal(new Set(row.traits).size, row.traits.length, row.name)
})

test('the definitions of the metrics are complete', () => {
    for(const metric of input_metrics){
        assert.ok(metric_groups.includes(metric.group), metric.key)
        if(metric.key !== 'blood_pressure') assert.ok(metric.min > 0 && metric.max > metric.min && metric.step, metric.key)
    }
    for(const metric of metrics.filter(dt => dt.ranges)){
        for(const ranges of Object.values(metric.ranges)){
            assert.equal(ranges[0][0], 0, metric.key)
            assert.ok(ranges.every(([from], idx) => idx === 0 || from > ranges[idx - 1][0]), metric.key)
        }
    }
})

test('the status changes at the right number', () => {
    for(const [key, value, expected, gender] of [
        ['blood_glucose', 69, 'Low'], ['blood_glucose', 70, 'Normal'], ['blood_glucose', 99, 'Normal'], ['blood_glucose', 100, 'Prediabetes'], ['blood_glucose', 126, 'Diabetes'],
        ['blood_glucose_after_meal', 139, 'Normal'], ['blood_glucose_after_meal', 140, 'Prediabetes'], ['blood_glucose_after_meal', 200, 'Diabetes'],
        ['hba1c', 5.6, 'Normal'], ['hba1c', 5.7, 'Prediabetes'], ['hba1c', 6.5, 'Diabetes'],
        ['gout', 7, 'Normal'], ['gout', 7.1, 'High'], ['gout', 9, 'Very High'], ['gout', 6, 'Normal', 'female'], ['gout', 6.1, 'High', 'female'], ['gout', 6.5, 'High', null],
        ['cholesterol', 199, 'Normal'], ['cholesterol', 200, 'Pre-High'], ['cholesterol', 240, 'High'],
        ['ldl', 129, 'Normal'], ['ldl', 130, 'Pre-High'], ['ldl', 190, 'Very High'], ['hdl', 40, 'Normal'], ['hdl', 49, 'Low', 'female'],
        ['triglyceride', 149, 'Normal'], ['triglyceride', 500, 'Very High'], ['creatinine', 1.2, 'Normal'], ['creatinine', 1.2, 'High', 'female'],
        ['egfr', 90, 'Normal'], ['egfr', 89, 'Slightly Low'], ['egfr', 59, 'Low'], ['egfr', 29, 'Very Low'],
        ['potassium', 3.4, 'Low'], ['potassium', 5, 'Normal'], ['potassium', 5.1, 'High'], ['potassium', 6, 'Very High'],
        ['hemoglobin', 12.9, 'Low'], ['hemoglobin', 8, 'Low'], ['hemoglobin', 7.9, 'Very Low', 'female'], ['hemoglobin', 12, 'Normal', 'female'], ['heart_rate', 100, 'Normal'], ['heart_rate', 101, 'High'],
        ['waist', 89, 'Normal'], ['waist', 90, 'High'], ['waist', 80, 'High', 'female'], ['bmi', '24.9', 'Healthy Weight'], ['bmi', 30, 'Obesity'],
        ['blood_pressure', '120/80', 'Normal'], ['blood_pressure', '121/80', 'Pre-High'], ['blood_pressure', '118/95', 'High'], ['blood_pressure', '185/60', 'Very High'], ['blood_pressure', '85/75', 'Low'], ['blood_pressure', '88/95', 'High']
    ]) assert.equal(status(key, value, gender), expected, `${key} ${value} ${gender ?? ''}`)
})

test('a metric that is not filled in has no reading', () => {
    assert.deepEqual(getReadings(null), {})
    assert.deepEqual(getReadings({ blood_pressure: null, blood_glucose: 0, gout: '0', cholesterol: undefined }), {})
    assert.deepEqual(Object.keys(getReadings({ gout: '5.4', ldl: null })), ['gout'])
})

test('the form only sends what is filled in', () => {
    assert.deepEqual(getTestData({ hba1c: '5,8', systolic: '120', diastolic: '80', ldl: ' ', test_date: '2026-12-20' }), { data: { blood_pressure: '120/80', hba1c: 5.8, test_date: '2026-12-20' }, errors: {}, is_empty: false })
    assert.ok(getTestData({}).is_empty && getTestData({ gout: '', test_date: '2026-12-20' }).is_empty)
    assert.deepEqual(getTestData({ gout: '5' }).errors, { test_date: 'Pick the day of the test' })
    assert.ok(getTestData({ gout: '5', test_date: '2026-12-27' }, '2026-12-26').errors.test_date)
    for(const [form, key] of [[{ systolic: '120' }, 'blood_pressure'], [{ systolic: '80', diastolic: '120' }, 'blood_pressure'], [{ gout: 'abc' }, 'gout'], [{ gout: '0' }, 'gout'], [{ blood_glucose: '90.5' }, 'blood_glucose'], [{ potassium: '45' }, 'potassium']]){
        const { errors, is_empty } = getTestData({ ...form, test_date: '2026-12-20' })
        assert.deepEqual([Object.keys(errors), is_empty], [[key], false], JSON.stringify(form))
    }
})

test('the body numbers decide the level, and every answer has a reason', () => {
    for(const [name, body, level, metric] of [
        ['Beef liver', { gout: 8 }, 'prohibited', 'Gout'], ['hati sapi', { gout: 8 }, 'prohibited', 'Gout'], ['Shrimp', { gout: 8 }, 'warning', 'Gout'], ['Shrimp', { gout: 9.5 }, 'prohibited', 'Gout'],
        ['Soda', { blood_glucose: 130 }, 'prohibited', 'Glucose'], ['Rice', { blood_glucose: 130 }, 'warning', 'Glucose'], ['Brown rice', { blood_glucose: 130 }, 'safe', 'Glucose'],
        ['Star fruit', { egfr: 50 }, 'prohibited', 'eGFR'], ['Banana', { potassium: 6.1 }, 'prohibited', 'Potassium'], ['Banana', { potassium: 3.2 }, 'safe', 'Potassium'],
        ['Beer', { sgpt: 160 }, 'prohibited', 'SGPT'], ['Tea', { hemoglobin: 11 }, 'warning', 'Hemoglobin'], ['Salted fish', { blood_pressure: '150/95' }, 'warning', 'Blood Pressure'],
        ['Salmon', { triglyceride: 300 }, 'safe', 'Triglycerides'], ['Butter', { ldl: 170 }, 'warning', 'LDL'], ['Coffee', { heart_rate: 110 }, 'warning', 'Resting Heart Rate']
    ]){
        const result = check(name, body)
        assert.equal(result.level, level, name)
        assert.ok(result.reasons[0].title.startsWith(metric) && result.reasons[0].text, name)
    }
    // Vegetables with purines don't raise the risk of gout
    assert.equal(check('Spinach', { gout: 9.5 }).level, 'safe')
})

test('the worst answer wins, and the same reason is shown once', () => {
    const result = check('Rice', { blood_glucose: 130, hba1c: 7, triglyceride: 300 })
    assert.equal(result.level, 'warning')
    assert.equal(result.reasons.length, 2)
    assert.equal(result.reasons[0].title, 'Glucose 130 mg/dL, Diabetes and HbA1c 7%, Diabetes')

    const mixed = check('Avocado', { potassium: 5.5, cholesterol: 250 })
    assert.deepEqual([mixed.level, mixed.reasons.map(dt => dt.level)], ['warning', ['warning', 'safe', 'safe']])
})

test('only call it safe when something was compared', () => {
    assert.deepEqual([check('Rice', healthy).level, check('Rice', healthy).total], ['safe', 4])
    assert.equal(check('Rice').level, 'empty')
    assert.equal(check('Rice', {}, ['Udang']).level, 'empty')
    assert.equal(check('Something new', healthy).level, 'unknown')
    // An ingredient that the user added has no traits
    const own = createIndex([{ name: 'Secret sauce', category: null, aliases: [], dishes: [], traits: null }])
    assert.equal(checkIngredient({ index: own, rules, readings: getReadings(healthy), allergies: [], name: 'secret sauce' }).level, 'unknown')
})

test('an allergy is found in the ingredient and in the name of the meal', () => {
    for(const [name, allergy, meal, level] of [
        ['Shrimp', 'udang', '', 'prohibited'], ['Rice', 'Udang', 'Nasi goreng udang', 'prohibited'], ['Rice', 'Udang', 'Nasi goreng ayam', 'safe'],
        ['Crab', 'seafood', '', 'prohibited'], ['Crab', 'shrimp', '', 'warning'], ['Cheese', 'Susu', '', 'prohibited'], ['Almond milk', 'Susu', '', 'safe'], ['Almond milk', 'milk', '', 'warning'],
        ['Tofu', 'kedelai', '', 'prohibited'], ['Noodle', 'gluten', '', 'prohibited'], ['Almond', 'peanut', '', 'safe'], ['Peanut butter', 'Kacang tanah', '', 'prohibited'],
        ['Long bean', 'peanut', 'Tumis kacang panjang', 'safe'], ['Chicken', 'Ayam', '', 'prohibited'], ['Something new', 'udang', 'Mie udang', 'prohibited'], ['Rice', 'debu', '', 'safe']
    ]) assert.equal(check(name, healthy, [allergy], meal).level, level, `${name}, allergy ${allergy}, ${meal}`)

    assert.equal(check('Tofu', healthy, ['Udang dan kedelai']).reasons.length, 1)
    assert.equal(check('Shrimp', {}, ['Udang']).level, 'prohibited')
})

// Cycles of 28 days : haid from 6 to 10 December, ovulation around the 19th, luteal from the 21st
const food_rules = read('haid_food_rule')
const metric_rules = read('haid_metric_rule')
const haid = [{ id: 1, start_date: '2026-11-08', end_date: '2026-11-12' }, { id: 2, start_date: '2026-12-06', end_date: '2026-12-10' }]
const summaryOf = (today, items = haid) => getHaidSummary(items, today)
const readingsOf = (body, tested_at = {}) => getReadings({ gender: 'female', ...body, tested_at })
const foodsOf = (phase, body = {}, allergies = []) => getPhaseFoods({ rows: index.rows, rules: food_rules, phase,
    check: (name) => checkIngredient({ index, rules, readings: readingsOf(body), allergies, name }) })
const alertsOf = (today, body, items) => getCycleAlerts({ rules: metric_rules, readings: readingsOf(body), summary: summaryOf(today, items) })

test('every haid rule can be reached', () => {
    const traits = new Set(rows.flatMap(row => row.traits))
    const seen = new Set()
    for(const rule of food_rules){
        assert.deepEqual(Object.keys(rule), ['phase', 'trait', 'effect', 'title', 'reason'])
        assert.ok(phase_order.includes(rule.phase) && traits.has(rule.trait) && ['good', 'limit'].includes(rule.effect), rule.trait)
        assert.ok(!seen.has(`${rule.phase},${rule.trait}`), `${rule.phase} ${rule.trait} is in the list twice`)
        seen.add(`${rule.phase},${rule.trait}`)
    }
    for(const rule of metric_rules){
        assert.deepEqual(Object.keys(rule), ['kind', 'moment', 'metric', 'status', 'level', 'text'])
        const metric = metrics.find(dt => dt.key === rule.metric)
        const statuses = rule.metric === 'blood_pressure' ? ['Low', 'Normal', 'Pre-High', 'High', 'Very High'] : metric.ranges.female.map(([, name]) => name)
        assert.ok([...phase_order, 'any', 'unusual_cycle', 'long_haid', 'low_hemoglobin'].includes(rule.moment), rule.moment)
        assert.ok(rule.status === null || statuses.includes(rule.status), `${rule.metric} has no "${rule.status}"`)
        assert.ok(['reading', 'now'].includes(rule.kind) && ['info', 'watch', 'doctor'].includes(rule.level) && rule.text.length <= 255)
        const key = JSON.stringify([rule.kind, rule.moment, rule.metric, rule.status])
        assert.ok(!seen.has(key), `${key} is in the list twice`)
        seen.add(key)
    }
    assert.deepEqual([...new Set(food_rules.map(dt => dt.phase))], phase_order)
})

test('a number gets the phase of its own test, not the phase of today', () => {
    const summary = summaryOf('2026-12-26')
    assert.deepEqual([summary.current.name, getDayPhase(summary, toDay('2026-12-14')).name], ['luteal', 'follicular'])

    const readings = readingsOf({ ldl: 135, heart_rate: 80, hemoglobin: 11, hba1c: 6, egfr: 95, gout: 5 },
        { ldl: '2026-12-14', heart_rate: '2026-12-23', hemoglobin: '2026-12-07', hba1c: '2026-12-14', egfr: '2026-12-14', gout: '2025-01-01' })
    const notes = getReadingNotes({ rules: metric_rules, readings, summary })
    assert.match(notes.ldl.texts[0], /higher/)
    assert.match(notes.heart_rate.texts[0], /few beats higher/)
    assert.match(notes.hemoglobin.texts[0], /ferritin/)
    assert.match(notes.hba1c.texts[0], /hemoglobin is low/)
    // The kidneys don't follow the cycle, and there is no haid data that old
    assert.deepEqual([notes.egfr.texts, notes.gout.phase, notes.gout.texts], [[], null, []])

    const without_haid = getReadingNotes({ rules: metric_rules, readings, summary: null })
    assert.deepEqual([without_haid.ldl.phase, without_haid.ldl.texts, without_haid.hba1c.texts.length], [null, [], 1])
})

test('the day of a test is the day for the user', () => {
    assert.equal(getLocalDay('2026-12-20'), toDay('2026-12-20'))
    const now = new Date(2026, 11, 20, 23, 30)
    assert.equal(getLocalDay(now.toISOString()), toDay('2026-12-20'))
    assert.equal(getLocalDay(now.toISOString().slice(0, 19).replace('T', ' ')), toDay('2026-12-20'))
    assert.deepEqual([getLocalDay(null), getLocalDay('abc')], [null, null])
})

test('the numbers only ask for care in the right phase', () => {
    const titles = (...args) => alertsOf(...args).map(dt => `${dt.level} ${dt.title.split(' ')[0]}`)
    assert.deepEqual(titles('2026-12-07', { hemoglobin: 11, egfr: 50 }), ['doctor eGFR', 'watch Hemoglobin'])
    assert.deepEqual(titles('2026-12-26', { hemoglobin: 11, egfr: 50 }), [])
    assert.deepEqual(titles('2026-12-26', { hemoglobin: 7 }), ['doctor Hemoglobin'])
    assert.deepEqual(titles('2026-12-26', { blood_glucose: 130, hba1c: 7 }), ['watch Glucose'])
    assert.deepEqual(titles('2026-12-26', { hemoglobin: 13, blood_glucose: 90 }), [])

    const long = [['2026-10-10', '2026-10-19'], ['2026-11-08', '2026-11-17'], ['2026-12-06', '2026-12-15']].map(([start_date, end_date], id) => ({ id, start_date, end_date }))
    assert.match(alertsOf('2026-12-26', { hemoglobin: 11 }, long)[0].text, /longer than 7 days/)

    const rare = ['2026-09-01', '2026-10-12', '2026-11-24'].map((start_date, id) => ({ id, start_date, end_date: null }))
    assert.match(alertsOf('2026-12-10', { bmi: 31, waist: 95 }, rare)[0].title, /^Waist .* and BMI|^BMI .* and Waist/)
})

test('the food of a phase never goes against the body info or allergies', () => {
    const iron = foodsOf('haid').find(dt => dt.trait === 'high_iron')
    assert.ok(iron.picks.length === 6 && iron.avoided === null, iron.picks.join())
    assert.ok(new Set(iron.picks.map(name => rows.find(row => row.name === name).category)).size >= 4, iron.picks.join())

    const gout = foodsOf('haid', { gout: 9.5 }).find(dt => dt.trait === 'high_iron')
    assert.ok(gout.picks.includes('Tofu') || gout.picks.includes('Spinach'), gout.picks.join())
    assert.match(gout.avoided.because[0], /^Gout 9.5/)
    assert.equal(rows.find(row => row.name === gout.avoided.names[0]).traits.some(trait => ['organ_meat', 'high_purine'].includes(trait)), true)

    for(const phase of phase_order) for(const [body, allergies] of [[{ gout: 9.5, potassium: 6.1, ldl: 195 }, []], [{ egfr: 20, blood_glucose: 200 }, ['Susu', 'seafood', 'kacang']], [{}, ['ikan', 'kedelai']]]){
        for(const food of foodsOf(phase, body, allergies).filter(dt => dt.effect === 'good')) for(const name of food.picks){
            assert.ok(['safe', 'empty'].includes(checkIngredient({ index, rules, readings: readingsOf(body), allergies, name }).level), `${phase} ${name}`)
        }
    }
    for(const phase of phase_order) for(const food of foodsOf(phase).filter(dt => dt.effect === 'good')) for(const name of food.picks) assert.ok(!rows.find(row => row.name === name).traits.includes('organ_meat'), name)
    // Not the thing that blocks the iron next to the iron
    for(const food of rows.filter(row => row.traits.includes('high_iron'))) assert.ok(!food.traits.includes('iron_blocker') && !food.name.includes('chocolate'), food.name)
    // Not loaded yet, or failed. Nothing is picked, because nobody knows if it is safe
    assert.ok(getPhaseFoods({ rows: index.rows, rules: food_rules, phase: 'haid', check: null }).filter(dt => dt.effect === 'good').every(dt => dt.picks.length === 0))
})

test('a phase gives tips, but never changes the level', () => {
    const inPhase = (name, phase, body) => checkIngredient({ index, rules, readings: readingsOf(body), allergies: [], name, phase: phase && { name: phase }, phase_rules: food_rules })
    const good_body = { gout: 4, blood_glucose: 90 }
    assert.deepEqual([inPhase('Coffee', 'haid', good_body).level, inPhase('Coffee', 'haid', good_body).tips.map(dt => dt.effect)], ['safe', ['limit']])
    assert.deepEqual(inPhase('Spinach', 'haid', good_body).tips.map(dt => dt.trait), ['high_iron'])
    // "Good for iron" next to "prohibited" would be confusing
    assert.deepEqual([inPhase('Beef liver', 'haid', { gout: 9.5 }).level, inPhase('Beef liver', 'haid', { gout: 9.5 }).tips], ['prohibited', []])
    assert.deepEqual(inPhase('Spinach', null, good_body).tips, [])
    assert.deepEqual(inPhase('Something new', 'haid', good_body).tips, [])
})

test('the sample foods of the landing page are the same as in the list', () => {
    for(const { name, traits } of read('landing_check')) assert.deepEqual(traits, rows.find(row => row.name === name)?.traits, name)
})

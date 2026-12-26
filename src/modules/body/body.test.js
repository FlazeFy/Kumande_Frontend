import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createIndex } from '../ingredient/match_ingredient.js'
import { checkIngredient } from './check_ingredient.js'
import { getReadings, getTestData, input_metrics, metric_groups, metrics } from './metric.js'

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
        ['hemoglobin', 12.9, 'Low'], ['hemoglobin', 12, 'Normal', 'female'], ['heart_rate', 100, 'Normal'], ['heart_rate', 101, 'High'],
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
    assert.deepEqual(getTestData({ hba1c: '5,8', systolic: '120', diastolic: '80', ldl: ' ' }), { data: { blood_pressure: '120/80', hba1c: 5.8 }, errors: {}, is_empty: false })
    assert.ok(getTestData({}).is_empty && getTestData({ gout: '' }).is_empty)
    for(const [form, key] of [[{ systolic: '120' }, 'blood_pressure'], [{ systolic: '80', diastolic: '120' }, 'blood_pressure'], [{ gout: 'abc' }, 'gout'], [{ gout: '0' }, 'gout'], [{ blood_glucose: '90.5' }, 'blood_glucose'], [{ potassium: '45' }, 'potassium']]){
        const { errors, is_empty } = getTestData(form)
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

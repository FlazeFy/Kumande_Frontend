import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import haidPhaseTokens from '../../design_token/variable/haid_phase.js'
import { cleanText } from '../ingredient/match_ingredient.js'
import { toDay } from '../helpers/haid.js'
import { getFootMet, getMet, getWorkoutTotal } from './calorie.js'
import { field_names, findExercise, getExerciseText, readExercise, searchExercises, types } from './exercise.js'
import { getExercises, getFields, getPlanData, getPlanError, getWorkoutData, getWorkoutError, newExercise, readNumber, setExerciseName } from './form.js'
import { getIdea } from './idea.js'
import { parseNotes, readDate } from './parse_note.js'
import { getPlanWeek, getWeek, getWeekDay, getWeekStart, getWorkoutName, readWorkouts } from './week.js'

const rows = JSON.parse(readFileSync(new URL('../../design_token/variable/exercise.json', import.meta.url), 'utf8'))
const today = '2026-12-27'
const parse = (text) => parseNotes(rows, text, today)
const one = (text) => {
    const { exercises } = parse(text)
    assert.equal(exercises.length, 1, text)
    return exercises[0]
}
const read = (list) => list.map(dt => readExercise(rows, dt))
const notes = `18/12/26
Treadmill: Avg 4,5, incline: 10, dur: 7 min
Row / Rear Deltoid: 36, 25 kg
Pull down: 60 kg, 36
Lateral Raise: 10 kg, 12
Seated leg press: 40 kg, 36`

test('the exercise list has no mistakes', () => {
    const names = new Map()
    assert.equal(new Set(rows.map(dt => dt.key)).size, rows.length)
    rows.forEach(row => {
        assert.match(row.key, /^[a-z_]{1,36}$/)
        assert.ok(types[row.type], row.key)
        assert.ok(row.fields.length > 0 && row.fields.every(key => field_names.includes(key)), row.key)
        assert.ok(row.met.length === 3 && row.met.every((val, idx) => val > 0 && val >= (row.met[idx - 1] ?? 0)), row.key)
        for(const text of [row.name, ...row.aliases].map(cleanText)){
            assert.ok(!names.has(text), `${text} is in ${names.get(text)} and ${row.key}`)
            names.set(text, row.key)
        }
        // Every exercise is found by its own name
        assert.equal(findExercise(rows, row.name)?.key, row.key)
    })
})

test('the notes of the user are read', () => {
    const { dates, exercises, unread } = parse(notes)
    assert.deepEqual(dates, ['2026-12-18'])
    assert.deepEqual(unread, [])
    assert.deepEqual(exercises, [
        { exercise_key: 'treadmill', exercise_name: 'Treadmill', duration: 7, speed: 4.5, incline: 10 },
        { exercise_key: 'rear_delt', exercise_name: 'Row / Rear Deltoid', weight: 25, reps: 36 },
        { exercise_key: 'lat_pulldown', exercise_name: 'Pull down', weight: 60, reps: 36 },
        { exercise_key: 'lateral_raise', exercise_name: 'Lateral Raise', weight: 10, reps: 12 },
        { exercise_key: 'leg_press', exercise_name: 'Seated leg press', weight: 40, reps: 36 }
    ])
    assert.deepEqual(read(exercises).map(getExerciseText), ['7 min, 4.5 km/h, 10% incline', '25 kg, 36 reps', '60 kg, 36 reps', '10 kg, 12 reps', '40 kg, 36 reps'])
})

test('notes in other words are read', () => {
    const cases = {
        'Bench press 3x12 @ 40kg': { weight: 40, reps: 36, sets: 3 },
        'Bench press 40 kg 3 x 12': { weight: 40, reps: 36, sets: 3 },
        '- Squat: 3 sets of 10, 50 kg': { weight: 50, reps: 30, sets: 3 },
        '1. Squat 3 sets 10 reps 50 kg': { weight: 50, reps: 30, sets: 3 },
        'Squat: 12, 12, 10, 50kg': { weight: 50, reps: 34, sets: 3 },
        'Squat: 12,12,10 50kg': { weight: 50, reps: 34, sets: 3 },
        'Leg press: 42,5 kg, 36': { weight: 42.5, reps: 36 },
        'Leg press: 22.25 kg, 36': { weight: 22.25, reps: 36 },
        'Leg press 100 lbs 12 reps': { weight: 45.36, reps: 12 },
        'Leg press: beban 40, reps 12, set 3': { weight: 40, reps: 36, sets: 3 },
        'Push up 20': { reps: 20 },
        'Plank: 90 detik': { duration: 1.5 },
        'Treadmill 30': { duration: 30 },
        'Treadmill: 30 menit, 6 km/jam, 2%': { duration: 30, speed: 6, incline: 2 },
        'Treadmill: 5 km/h, 12:30': { duration: 12.5, speed: 5 },
        'Lari 5 km 32 menit': { duration: 32, distance: 5 },
        'Swimming 800 m, 25 min': { duration: 25, distance: 0.8 },
        'Badminton 1 h 15 min': { duration: 75 },
        'Futsal 1,5 jam': { duration: 90 }
    }
    for(const [text, numbers] of Object.entries(cases)){
        const { exercise_key, exercise_name, ...found } = one(text)
        assert.deepEqual(found, numbers, text)
        assert.ok(exercise_key, text)
        assert.ok(!/\d/.test(exercise_name), text)
    }
    // Not in the list, so it stays as the user wrote it
    assert.deepEqual(one('Landmine twist: 15 kg, 20'), { exercise_key: null, exercise_name: 'Landmine twist', weight: 15, reps: 20 })
    // A title or a remark is shown to the user, and never guessed
    assert.deepEqual(parse('Push day\nfelt great today\nBench press 40 kg 10').unread, ['Push day', 'felt great today'])
    assert.deepEqual(parse('17/12/26\nSquat 10\n18/12/26\nSquat 12').dates, ['2026-12-17', '2026-12-18'])
    assert.deepEqual(parse('').exercises, [])
})

test('a date is read with the day first', () => {
    const cases = {
        '18/12/26': '2026-12-18', '18-12-2026': '2026-12-18', '18.12.26:': '2026-12-18', '2026-12-18': '2026-12-18', '12/18/26': '2026-12-18', '5/6/26': '2026-06-05',
        'Fri, 18 Dec 2026': '2026-12-18', 'Jumat, 18 Desember 2026': '2026-12-18', '18 des': '2026-12-18', '18/12': '2026-12-18', '29/12': '2025-12-29', '31/02/26': null, '45/13/26': null, 'Squat': null, '12 squat': null
    }
    for(const [text, date] of Object.entries(cases)) assert.equal(readDate(text, today), date, text)
})

test('an exercise is found by its name, the most exact one first', () => {
    const cases = { 'Incline bench press': 'incline_press', 'Leg press machine': 'leg_press', 'LARI PAGI': 'running', 'Seated row': 'seated_row', 'lying leg curl': 'leg_curl', 'Hammer curl': 'biceps_curl', 'Throw': null, '': null }
    for(const [name, key] of Object.entries(cases)) assert.equal(findExercise(rows, name)?.key ?? null, key, name)
    assert.equal(searchExercises(rows, 'tread')[0].key, 'treadmill')
    assert.deepEqual(searchExercises(rows, 'pu').slice(0, 2).map(dt => dt.key), ['pull_up', 'push_up'])
    assert.equal(searchExercises(rows, 'renang')[0].key, 'swimming')
    assert.ok(searchExercises(rows, 'press').every(dt => /press/i.test([dt.name, ...dt.aliases].join())))
    assert.deepEqual(searchExercises(rows, ' '), [])
})

test('the calories follow the formula of the source', () => {
    // 4.5 km/h is 75 m/min : 0.1 x 75 + 1.8 x 75 x 0.1 + 3.5 = 24.5, and that is 7 MET
    assert.equal(getFootMet(4.5, 10), 7)
    // 10 km/h is 166.67 m/min : 0.2 x 166.67 + 3.5 = 36.83
    assert.ok(Math.abs(getFootMet(10) - 36.833 / 3.5) < 0.001)

    const items = read(parse(notes).exercises)
    // 7 MET x 70 kg x 7 minutes
    assert.deepEqual(getWorkoutTotal({ items, duration: null, effort: 2, weight: 70 }), { minutes: 7, calorie: 57, is_partial: true, cardio: 14, has_strength: true, lifted: 4620 })
    // The other 38 minutes belong to the weights, at 3.5 MET
    const total = getWorkoutTotal({ items, duration: 45, effort: 2, weight: 70 })
    assert.equal(total.calorie, Math.round(70 * (7 * 7 + 3.5 * 38) / 60))
    assert.ok(!total.is_partial && total.minutes === 45 && total.cardio === 14)
    // Never a number without the weight or the time
    assert.equal(getWorkoutTotal({ items, duration: 45, effort: 2, weight: null }).calorie, null)
    assert.equal(getWorkoutTotal({ items: items.slice(1), duration: null, effort: 2, weight: 70 }).calorie, null)
    assert.equal(getWorkoutTotal({ items: [], duration: null, effort: 2, weight: 70 }).minutes, 0)
    // The speed of a run without one comes from its distance
    assert.equal(getMet(readExercise(rows, one('Lari 5 km 30 menit')), 1), getFootMet(10))
    // A slow walk is not an active minute
    assert.equal(getWorkoutTotal({ items: read([one('Walking 30')]), duration: null, effort: 1, weight: 70 }).cardio, 0)
    assert.equal(getWorkoutTotal({ items: read([one('Walking 30')]), duration: null, effort: 2, weight: 70 }).cardio, 30)
})

test('the form keeps what the user typed and only sends what is shown', () => {
    assert.deepEqual(['4,5', '4.5', ' 12 ', '', null].map(readNumber), [4.5, 4.5, 12, null, null])
    assert.ok(['-1', 'abc', '1,2,3', '1e5'].every(val => Number.isNaN(readNumber(val))))

    // The API can give a decimal as a text
    const saved = newExercise(rows, { exercise_key: 'lat_pulldown', exercise_name: 'Pull down', weight: '60.00', reps: 36, sets: null })
    assert.equal(saved.weight, '60')
    assert.deepEqual(getFields(rows, saved), ['weight', 'reps', 'sets'])
    // Another exercise asks for other numbers, and a hidden one is not sent
    const changed = setExerciseName(rows, { ...newExercise(rows), weight: '60' }, 'Treadmill')
    assert.deepEqual(getFields(rows, changed), ['duration', 'speed', 'incline'])
    assert.equal(getExercises(rows, [changed])[0].weight, null)
    // A number of the notes is never lost
    assert.ok(getFields(rows, newExercise(rows, one('Treadmill 30 min 3 km'))).includes('distance'))
    assert.equal(newExercise(rows, one('Landmine twist: 15 kg, 20')).kind, 'strength')
    assert.equal(newExercise(rows, { exercise_name: 'Skating', duration: 30 }).kind, 'cardio')
    // An empty row is no exercise
    assert.equal(getExercises(rows, [newExercise(rows), saved]).length, 1)
})

test('the form says what to fix', () => {
    const now = new Date('2026-12-27T10:00:00')
    const form = { workout_name: ' ', workout_at: '2026-12-18T18:00', duration: '', effort: 2, note: '', workout_plan_id: null, exercises: parse(notes).exercises.map(dt => newExercise(rows, dt)) }
    const getError = (change) => getWorkoutError(rows, { ...form, ...change }, now)
    const withFirst = (change) => ({ exercises: [{ ...form.exercises[0], ...change }] })

    assert.equal(getError({}), null)
    assert.match(getError({ workout_at: '' }), /when/)
    assert.match(getError({ workout_at: '2026-12-28T18:00' }), /future/)
    assert.match(getError({ exercises: [newExercise(rows)] }), /at least one/)
    assert.match(getError(withFirst({ exercise_name: '' })), /name/)
    assert.match(getError(withFirst({ speed: 'fast' })), /Speed of Treadmill is not a number/)
    assert.match(getError(withFirst({ speed: '0' })), /more than 0/)
    assert.equal(getError(withFirst({ incline: '0' })), null)
    assert.match(getError({ exercises: [{ ...form.exercises[1], reps: '1,5' }] }), /whole number/)
    assert.match(getError({ duration: '5' }), /less than/)
    assert.match(getError({ duration: '-5' }), /minutes/)
    assert.equal(getError({ duration: '45' }), null)

    const data = getWorkoutData(rows, form)
    assert.equal(data.workout_name, null)
    assert.equal(data.workout_at, new Date('2026-12-18T18:00').toISOString())
    assert.deepEqual(data.workout_exercise[2], { exercise_key: 'lat_pulldown', exercise_name: 'Pull down', duration: null, speed: null, incline: null, distance: null, weight: 60, reps: 36, sets: null })

    assert.match(getPlanError(rows, { ...form, day: '' }), /day/)
    assert.equal(getPlanError(rows, { ...form, day: 'Mon' }), null)
    assert.equal(getPlanData(rows, { ...form, day: 'Mon', time: '' }).time, null)
})

const workout = (id, date, list, more = {}) => ({ id, workout_at: `${date}T05:00:00.000000Z`, duration: null, effort: 2, workout_exercise: list, ...more })
const run = { exercise_key: 'running', exercise_name: 'Running', duration: 30 }
const squat = { exercise_key: 'squat', exercise_name: 'Squat', weight: 50, reps: 30 }

test('a week counts days, minutes, and calories', () => {
    // 27 December 2026 is a Sunday
    assert.equal(getWeekDay(toDay(today)), 0)
    assert.equal(getWeekStart(toDay('2026-12-26')), toDay('2026-12-20'))

    const workouts = readWorkouts(rows, [workout('a', '2026-12-21', [run, squat], { duration: 60 }), workout('b', '2026-12-23', [run]), workout('c', '2026-12-23', [squat]), workout('old', '2026-12-19', [run])], 60)
    assert.deepEqual(workouts.map(dt => dt.item.id).slice(-1), ['old'])
    const meals = [{ consume_at: '2026-12-21 05:00:00', calorie: '400' }, { consume_at: '2026-12-21 10:00:00', calorie: 350 }]
    const week = getWeek({ workouts, meals, start: toDay('2026-12-20') })

    assert.equal(week.active, 2)
    // Running is hard, so 60 minutes count as 120
    assert.equal(week.cardio, 120)
    assert.equal(week.strength, 2)
    assert.equal(week.days[1].eaten, 750)
    assert.equal(week.days[1].burned, Math.round(60 * (7.5 * 30 + 5 * 30) / 60))
    assert.ok(week.is_partial)
    assert.equal(getWeek({ workouts: readWorkouts(rows, [workout('a', '2026-12-21', [run])], null), meals, start: toDay('2026-12-20') }).burned, null)
    assert.equal(getWorkoutName(workouts.find(dt => dt.item.id === 'a')), 'Running, Squat')
    assert.equal(getWorkoutName({ item: {}, items: [run, squat, squat].map(dt => readExercise(rows, dt)) }), 'Running, Squat, and 1 more')
})

test('a plan is done by a workout of the same week', () => {
    const plans = [
        { id: 'p1', day: 'Mon', time: '18:00:00', workout_plan_exercise: [run] }, { id: 'p2', day: 'Mon', time: null, workout_plan_exercise: [squat] },
        { id: 'p3', day: 'Wed', time: null, workout_plan_exercise: [run] }, { id: 'p4', day: 'Fri', time: null, workout_plan_exercise: [run] },
        { id: 'p5', day: 'Tue', time: null, created_at: '2026-12-23T03:00:00.000000Z', workout_plan_exercise: [run] }
    ]
    const workouts = readWorkouts(rows, [workout('a', '2026-12-22', [run], { workout_plan_id: 'p1' }), workout('b', '2026-12-14', [squat], { workout_plan_id: 'p2' })], 60)
    const week = getPlanWeek({ rows, plans, workouts, today: toDay('2026-12-23') })

    assert.deepEqual(week.map(dt => dt.name), ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
    assert.deepEqual(week[1].plans.map(dt => [dt.item.id, dt.status]), [['p1', 'done'], ['p2', 'missed']])
    assert.deepEqual([week[2], week[3], week[5]].map(dt => dt.plans[0].status), ['next', 'today', 'next'])
})

test('the idea is the plan first, then the phase, then what is missing this week', () => {
    const day = toDay(today)
    const getFor = ({ workouts = [], ...more }) => getIdea({ plans: [], today: day, phase: null, week: getWeek({ workouts: readWorkouts(rows, workouts, 60), meals: [], start: getWeekStart(day) }), ...more })
    const plan = { item: { id: 'p1' }, status: 'today', items: [] }

    assert.equal(getFor({ plans: [plan] }).plan, plan)
    assert.equal(getFor({ plans: [{ ...plan, status: 'done' }] }).plan, null)
    assert.match(getFor({ workouts: [workout('a', today, [run])] }).title, /well done/)
    assert.equal(getFor({ phase: haidPhaseTokens.haid }).title, haidPhaseTokens.haid.move[0])
    assert.match(getFor({}).title, /^30 minutes/)
})

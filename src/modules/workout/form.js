import { field_names, fields, findExercise, own_types, readExercise } from './exercise.js'
import { day_names } from './week.js'

export const max_exercises = 30
export const max_name = 75
const max_note = 255
let last_id = 0

// "4,5" and "4.5" are the same number. Returns null for an empty field, and NaN for something that is not a number
export const readNumber = (val) => {
    const text = String(val ?? '').trim().replace(',', '.')
    return text === '' ? null : /^\d+(\.\d+)?$/.test(text) ? Number(text) : NaN
}

/**
 * One exercise in the form. Its numbers are texts, because the user is still typing them
 *
 * @param {Array} rows - Rows of exercise.json
 * @param {Object} data - An exercise of the API or of parseNotes, or nothing for an empty one
 */
export const newExercise = (rows, data = {}) => {
    const filled = field_names.filter(key => data[key] !== null && data[key] !== undefined)
    return {
        id: ++last_id,
        exercise_name: data.exercise_name ?? '',
        exercise_key: data.exercise_key ?? null,
        // Only for an exercise that is not in the list
        kind: filled.length === 0 || readExercise(rows, data).type === 'strength' ? 'strength' : 'cardio',
        filled,
        ...Object.fromEntries(field_names.map(key => [key, filled.includes(key) ? String(Number(data[key])) : '']))
    }
}

// A new name can be another exercise, with other fields
export const setExerciseName = (rows, item, name) => ({ ...item, exercise_name: name, exercise_key: findExercise(rows, name)?.key ?? null })

// The fields of this exercise, and the ones that were already filled in by the notes or an older version
export const getFields = (rows, item) => {
    const own = rows.find(dt => dt.key === item.exercise_key)?.fields ?? own_types[item.kind].fields
    return [...own, ...item.filled.filter(key => !own.includes(key))]
}

// Only what is on the screen is saved
const getNumbers = (rows, item) => {
    const shown = getFields(rows, item)
    return Object.fromEntries(field_names.map(key => [key, shown.includes(key) ? readNumber(item[key]) : null]))
}

const isEmpty = (item) => item.exercise_name.trim() === '' && field_names.every(key => String(item[key]).trim() === '')

export const getExercises = (rows, items) => items.filter(dt => !isEmpty(dt)).map(item => ({
    exercise_key: item.exercise_key,
    exercise_name: item.exercise_name.trim().slice(0, max_name),
    ...getNumbers(rows, item)
}))

// For the calories below the form. A number that is wrong is left out until it is fixed
export const readForm = (rows, items) => getExercises(rows, items).map(dt => readExercise(rows, Object.fromEntries(Object.entries(dt).map(([key, val]) => [key, Number.isNaN(val) ? null : val]))))

// What to fix first, in words, or null
const getExercisesError = (rows, items) => {
    const list = getExercises(rows, items)
    if(list.length === 0) return 'Add at least one exercise'
    if(list.length > max_exercises) return `One workout can have ${max_exercises} exercises`

    for(const item of list){
        if(item.exercise_name === '') return 'Every exercise needs a name'
        for(const key of field_names){
            const { name, max, step, is_zero } = fields[key]
            const val = item[key]
            if(val === null) continue
            if(Number.isNaN(val)) return `${name} of ${item.exercise_name} is not a number`
            if(val > max || (is_zero ? val < 0 : val <= 0)) return `${name} of ${item.exercise_name} must be ${is_zero ? '0' : 'more than 0'}${is_zero ? ' to ' : ' and at most '}${max.toLocaleString('en-US')}`
            if(step === 1 && !Number.isInteger(val)) return `${name} of ${item.exercise_name} must be a whole number`
        }
    }
    return null
}

/**
 * Checks the form of a workout. The API checks the same rules
 *
 * @param {Object} form - workout_name, workout_at (local, like the datetime field), duration, effort, note, and exercises
 * @param {Date} now
 * @returns {string|null}
 */
export const getWorkoutError = (rows, form, now = new Date()) => {
    const time = new Date(form.workout_at)
    const duration = readNumber(form.duration)

    if(Number.isNaN(time.getTime())) return 'Pick when you did it'
    if(time > now) return "The time can't be in the future"
    const error = getExercisesError(rows, form.exercises)
    if(error) return error
    if(duration !== null && !(duration > 0 && duration <= fields.duration.max)) return `Total minutes must be more than 0 and at most ${fields.duration.max.toLocaleString('en-US')}`
    if(duration !== null && duration < readForm(rows, form.exercises).reduce((sum, dt) => sum + (dt.duration ?? 0), 0)) return 'The total minutes are less than those of the exercises together'
    return null
}

export const getPlanError = (rows, form) => day_names.includes(form.day) ? getExercisesError(rows, form.exercises) : 'Pick a day'

export const getWorkoutData = (rows, form) => ({
    workout_name: form.workout_name.trim().slice(0, max_name) || null,
    workout_at: new Date(form.workout_at).toISOString(),
    duration: readNumber(form.duration),
    effort: form.effort,
    note: form.note.trim().slice(0, max_note) || null,
    workout_plan_id: form.workout_plan_id,
    workout_exercise: getExercises(rows, form.exercises)
})

export const getPlanData = (rows, form) => ({
    workout_name: form.workout_name.trim().slice(0, max_name) || null,
    day: form.day,
    time: form.time || null,
    workout_plan_exercise: getExercises(rows, form.exercises)
})

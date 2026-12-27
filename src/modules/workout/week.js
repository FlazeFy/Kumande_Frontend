import { getLocalDay } from '../helpers/date.js'
import { readExercise, toNumber } from './exercise.js'
import { getWorkoutTotal } from './calorie.js'

// The least an adult needs in a week, from the WHO. See the References page
export const goals = { cardio: 150, strength: 2 }
export const day_names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// 1 January 1970 was a Thursday
export const getWeekDay = (day) => (day + 4) % 7
export const getWeekStart = (day) => day - getWeekDay(day)

// The workouts of the API with their day, exercises, and totals. They are never saved, because they change with the body weight
export const readWorkouts = (rows, workouts, weight) => workouts
    .map(item => {
        const items = (item.workout_exercise ?? []).map(dt => readExercise(rows, dt))
        const total = getWorkoutTotal({ items, duration: toNumber(item.duration), effort: Number(item.effort) || 2, weight })
        return { item, day: getLocalDay(item.workout_at), items, total }
    })
    .filter(dt => dt.day !== null)
    .sort((a, b) => String(b.item.workout_at).localeCompare(String(a.item.workout_at)))

// "Push day", or the first exercises when it has no name
export const getWorkoutName = ({ item, items }) => item.workout_name || (items.length === 0 ? 'Workout' : `${items.slice(0, 2).map(dt => dt.name).join(', ')}${items.length > 2 ? `, and ${items.length - 2} more` : ''}`)

/**
 * One week, from Sunday to Saturday
 *
 * @param {Array} workouts - Result of readWorkouts
 * @param {Array} meals - Rows of /consume/range
 * @param {number} start - The Sunday, as a whole number like in haid.js
 * @returns {Object} days ({ day, workouts, burned, eaten }), active, cardio, strength (in days), burned (null when it can't be counted), and is_partial
 */
export const getWeek = ({ workouts, meals, start }) => {
    const days = day_names.map((name, idx) => {
        const day = start + idx
        const done = workouts.filter(dt => dt.day === day)
        return {
            name, day, workouts: done,
            burned: done.reduce((sum, dt) => sum + (dt.total.calorie ?? 0), 0),
            eaten: meals.filter(dt => getLocalDay(dt.consume_at) === day).reduce((sum, dt) => sum + (Number(dt.calorie) || 0), 0)
        }
    })
    const done = days.flatMap(dt => dt.workouts)

    return {
        days,
        active: days.filter(dt => dt.workouts.length > 0).length,
        cardio: done.reduce((sum, dt) => sum + dt.total.cardio, 0),
        strength: days.filter(dt => dt.workouts.some(item => item.total.has_strength)).length,
        burned: done.some(dt => dt.total.calorie !== null) ? days.reduce((sum, dt) => sum + dt.burned, 0) : null,
        is_partial: done.some(dt => dt.total.is_partial)
    }
}

/**
 * The plan of this week, with what is already done
 *
 * @returns {Array} { name, day, plans : [{ item, items, workout, status }] }. The status is done, today, missed, or next
 */
export const getPlanWeek = ({ rows, plans, workouts, today }) => {
    const start = getWeekStart(today)

    return day_names.map((name, idx) => {
        const day = start + idx
        return {
            name, day,
            plans: plans
                .filter(dt => dt.day === name)
                .sort((a, b) => (a.time ?? '99').localeCompare(b.time ?? '99'))
                .map(item => {
                    // Done on another day of the same week still counts
                    const workout = workouts.find(dt => dt.item.workout_plan_id === item.id && dt.day >= start && dt.day < start + 7) ?? null
                    // A plan that was made on Friday was not missed on Monday
                    const is_new = getLocalDay(item.created_at) > day
                    return {
                        item, workout,
                        items: (item.workout_plan_exercise ?? []).map(dt => readExercise(rows, dt)),
                        status: workout ? 'done' : day === today ? 'today' : day < today && !is_new ? 'missed' : 'next'
                    }
                })
        }
    })
}

// The numbers and the formula are on the References page. One MET is 1 kcal for each kg of body weight in an hour
const moderate_met = 3
const hard_met = 6
// From this speed most people run
const run_speed = 7

export const efforts = [{ key: 1, name: 'Easy' }, { key: 2, name: 'Medium' }, { key: 3, name: 'Hard' }]

// Walking or running, also uphill. The formula uses meters per minute
export const getFootMet = (speed, incline = 0, is_run = speed > run_speed) => {
    const pace = speed * 1000 / 60
    const grade = Math.max(0, incline ?? 0) / 100
    const oxygen = is_run ? 0.2 * pace + 0.9 * pace * grade : 0.1 * pace + 1.8 * pace * grade
    return (oxygen + 3.5) / 3.5
}

// item is the result of readExercise
export const getMet = (item, effort) => {
    const speed = item.speed || (item.distance && item.duration ? item.distance / item.duration * 60 : null)
    if(item.row?.is_on_foot && speed) return getFootMet(speed, item.incline)
    return item.met[effort - 1] ?? item.met[1]
}

// An exercise without its own time gets a part of what is left of the whole workout. The machines at the gym mostly have no time
const withMinutes = (items, duration) => {
    const untimed = items.filter(dt => !dt.duration).length
    const left = (duration ?? 0) - items.reduce((sum, dt) => sum + (dt.duration ?? 0), 0)
    const share = untimed > 0 && left > 0 ? left / untimed : null
    return items.map(dt => ({ ...dt, minutes: dt.duration || share }))
}

/**
 * What one workout adds up to
 *
 * @param {Array} items - Results of readExercise
 * @param {number} duration - Minutes of the whole workout, or null
 * @param {number} effort - Key of efforts
 * @param {number} weight - Body weight in kg, or null
 * @returns {Object} minutes, calorie (null without a weight or a time), is_partial (some exercises have no time, so they are not counted),
 * cardio (minutes for the goal of the week, hard ones count twice), has_strength, and lifted (kg of all reps together)
 */
export const getWorkoutTotal = ({ items, duration, effort, weight }) => {
    const timed = withMinutes(items, duration)
    const counted = timed.filter(dt => dt.minutes)
    const sum = (list, getValue) => list.reduce((total, dt) => total + getValue(dt), 0)
    const getCardio = (item) => {
        const met = getMet(item, effort)
        return met >= hard_met ? item.minutes * 2 : met >= moderate_met ? item.minutes : 0
    }

    return {
        minutes: Math.round(Math.max(duration ?? 0, sum(counted, dt => dt.minutes))),
        calorie: weight > 0 && counted.length > 0 ? Math.round(sum(counted, dt => getMet(dt, effort) * weight * dt.minutes / 60)) : null,
        is_partial: counted.length < timed.length,
        cardio: Math.round(sum(counted.filter(dt => ['cardio', 'sport'].includes(dt.type)), getCardio)),
        has_strength: items.some(dt => dt.type === 'strength'),
        lifted: Math.round(sum(items, dt => (dt.weight ?? 0) * (dt.reps ?? 0)))
    }
}

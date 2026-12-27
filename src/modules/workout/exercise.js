import { cleanText } from '../ingredient/match_ingredient.js'

// Every number of an exercise. The reps are the ones of all sets together, so 3 sets of 12 are 36
export const fields = {
    duration: { name: 'Minutes', unit: 'min', max: 1440, step: 'any' },
    speed: { name: 'Speed', unit: 'km/h', max: 60, step: 'any' },
    incline: { name: 'Incline', unit: '%', max: 40, step: 'any', is_zero: true },
    distance: { name: 'Distance', unit: 'km', max: 500, step: 'any' },
    weight: { name: 'Weight', unit: 'kg', max: 600, step: 'any' },
    reps: { name: 'Total reps', unit: 'reps', max: 10000, step: 1 },
    sets: { name: 'Sets', unit: 'sets', max: 100, step: 1 }
}
export const field_names = Object.keys(fields)

export const types = { cardio: 'Cardio', strength: 'Weights', sport: 'Sport', mobility: 'Stretch' }
// For an exercise that is not in the list. The user picks one of the two
export const own_types = {
    cardio: { fields: ['duration', 'speed'], met: [3.5, 5, 7.5] },
    strength: { fields: ['weight', 'reps', 'sets'], met: [3.5, 3.5, 6] }
}

/**
 * The exercise of the list for a name in any words. "Seated leg press" and "Leg press machine" are both the leg press
 *
 * @param {Array} rows - Rows of exercise.json
 * @returns {Object} The row, or null when it is not in the list
 */
export const findExercise = (rows, name) => {
    const clean = ` ${cleanText(name)} `
    let best = null

    if(clean.trim() === '') return null
    rows.forEach(row => [row.name, ...row.aliases].forEach(text => {
        const alias = cleanText(text)
        // The longest one is the most exact. "Incline bench press" also has "bench press" in it
        if(clean.includes(` ${alias} `) && alias.length > (best?.length ?? 0)) best = { row, length: alias.length }
    }))
    return best?.row ?? null
}

// Names for the list below the field. Its own name goes before another name, and the start of a name before a word in it
export const searchExercises = (rows, text, max = 6) => {
    const clean = cleanText(text)
    if(clean === '') return []
    const getRank = (row) => {
        const names = [row.name, ...row.aliases].map(cleanText)
        return names[0].startsWith(clean) ? 0 : names.some(dt => dt.startsWith(clean)) ? 1 : names.some(dt => dt.includes(` ${clean}`)) ? 2 : 3
    }
    return rows.map(row => ({ row, rank: getRank(row) })).filter(dt => dt.rank < 3).sort((a, b) => a.rank - b.rank || a.row.name.localeCompare(b.row.name, 'en')).slice(0, max).map(dt => dt.row)
}

// MySQL gives a decimal as a text
export const toNumber = (val) => val === null || val === undefined || val === '' || Number.isNaN(Number(val)) ? null : Number(val)

// An exercise of the API or the form with its row, its type, and real numbers
export const readExercise = (rows, item) => {
    const row = rows.find(dt => dt.key === item.exercise_key) ?? null
    const numbers = Object.fromEntries(field_names.map(key => [key, toNumber(item[key])]))
    const type = row?.type ?? (numbers.weight !== null || numbers.reps !== null || numbers.sets !== null ? 'strength' : 'cardio')
    return { ...numbers, name: item.exercise_name, row, type, met: row?.met ?? own_types[type].met }
}

const format = (val) => Number(val.toFixed(2)).toLocaleString('en-US')

// "7 min, 4.5 km/h, 10% incline" or "60 kg, 36 reps in 3 sets"
export const getExerciseText = (item) => {
    const parts = {
        duration: (val) => `${format(val)} min`,
        distance: (val) => `${format(val)} km`,
        speed: (val) => `${format(val)} km/h`,
        incline: (val) => val > 0 ? `${format(val)}% incline` : null,
        weight: (val) => `${format(val)} kg`,
        reps: (val) => `${format(val)} ${val === 1 ? 'rep' : 'reps'}${item.sets > 1 ? ` in ${format(item.sets)} sets` : ''}`,
        sets: (val) => item.reps === null ? `${format(val)} ${val === 1 ? 'set' : 'sets'}` : null
    }
    return Object.keys(parts).map(key => item[key] === null ? null : parts[key](item[key])).filter(Boolean).join(', ')
}

import { cleanText } from '../ingredient/match_ingredient.js'
import { findExercise } from './exercise.js'

const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
// The Indonesian ones that start in another way
const local_months = { mei: 4, agu: 7, agt: 7, okt: 9, des: 11 }
const pound = 0.45359237
const mile = 1.609344
const num = '(\\d+(?:\\.\\d+)?)'

const toDate = (year, month, day) => {
    const full = year < 100 ? 2000 + year : year
    const date = new Date(Date.UTC(full, month, day))
    // 31/02 would become the 3rd of March
    return date.getUTCMonth() === month && date.getUTCDate() === day ? date.toISOString().slice(0, 10) : null
}

// "18/12/26", "18-12-2026", "2026-12-18", "Fri, 18 Dec 2026", or "18 Desember". The day comes first, like in Indonesia. Returns YYYY-MM-DD or null
export const readDate = (text, today) => {
    const clean = text.trim().toLowerCase().replace(/^[a-z']+\s*,\s*/, '').replace(/^(mon|tue|wed|thu|fri|sat|sun|sen|sel|rab|kam|jum|sab|min)[a-z']*\s+/, '').replace(/[:.,]+$/, '')
    const iso = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
    if(iso) return toDate(Number(iso[1]), iso[2] - 1, Number(iso[3]))

    const year = Number(today.slice(0, 4))
    // Without a year it is the last time that this day passed
    const getPassed = (month, day) => {
        const date = toDate(year, month, day)
        return date && date > today ? toDate(year - 1, month, day) : date
    }

    const short = clean.match(/^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{4}|\d{2}))?$/)
    if(short){
        const [first, second] = [Number(short[1]), Number(short[2])]
        // 12/18/26 can only be the 18th of December
        const [day, month] = second > 12 && first <= 12 ? [second, first] : [first, second]
        return short[3] ? toDate(Number(short[3]), month - 1, day) : getPassed(month - 1, day)
    }

    const long = clean.match(/^(\d{1,2})\s+([a-z]{3,})\s*(\d{4}|\d{2})?$/)
    if(long){
        const name = long[2].slice(0, 3)
        const month = local_months[name] ?? months.indexOf(name)
        if(month < 0) return null
        return long[3] ? toDate(Number(long[3]), month, Number(long[1])) : getPassed(month, Number(long[1]))
    }
    return null
}

// "4,5" is a decimal, but "36, 25 kg" and "12,12,10" are lists. Two numbers with more than one digit after the comma are a list too, except for the plates of 0.25 and 0.75
const fixComma = (text) => text
    .replace(/\d+(?:,\d+){2,}/g, list => list.replace(/,/g, ', '))
    .replace(/(\d),(\d+)/g, (_, first, second) => second.length === 1 || ['25', '50', '75'].includes(second) ? `${first}.${second}` : `${first}, ${second}`)

const labels = {
    duration: 'dur|duration|durasi|time|waktu|lama',
    speed: 'avg speed|average speed|avg|average|speed|kecepatan',
    incline: 'incline|inc|inclination|gradient|grade|tanjakan',
    distance: 'dist|distance|jarak',
    weight: 'weight|beban|load',
    // Before the reps, because those are for one set
    sets: 'sets|set',
    reps: 'reps|rep|repetisi'
}
const all_labels = Object.values(labels).join('|')

// Each one is taken out of the text, so a number is never used twice. The order matters: "km/h" has "km" in it
const rules = [
    ['duration', new RegExp(`(\\d+):(\\d{2})\\s*(?:min(?:ute)?s?|mnt|menit)?`), (a, b) => Number(a) + Number(b) / 60],
    ['speed', new RegExp(`${num}\\s*(?:km\\s*/\\s*h(?:r|our)?|km\\s*/\\s*jam|kmh|kph)\\b`), Number],
    ['speed', new RegExp(`${num}\\s*mph\\b`), (val) => val * mile],
    ['duration', new RegExp(`${num}\\s*(?:hours?|hrs?|h|jam)\\b`), (val) => val * 60, true],
    ['duration', new RegExp(`${num}\\s*(?:min(?:ute)?s?|mnt|menit)\\b`), Number, true],
    ['duration', new RegExp(`${num}\\s*(?:seconds?|secs?|s|detik)\\b`), (val) => val / 60, true],
    ['weight', new RegExp(`${num}\\s*(?:kgs?|kilos?|kilograms?)\\b`), Number],
    ['weight', new RegExp(`${num}\\s*(?:lbs?|pounds?)\\b`), (val) => val * pound],
    ['distance', new RegExp(`${num}\\s*(?:km|kilometers?|k)\\b`), Number],
    ['distance', new RegExp(`${num}\\s*(?:meters?|metres?|m)\\b`), (val) => val / 1000],
    ['incline', new RegExp(`${num}\\s*%`), Number]
]

const round = (val) => Number(val.toFixed(2))

// The numbers of one line. is_timed : a number without a unit is the time, because "Treadmill 30" has no reps
const readNumbers = (text, is_timed) => {
    const res = {}
    let rest = fixComma(text.toLowerCase())
    const take = (regex, use) => {
        const found = rest.match(regex)
        if(!found) return false
        use(...found.slice(1))
        rest = rest.replace(regex, ' ; ')
        return true
    }

    rules.forEach(([key, regex, convert, is_added]) => {
        // "1 h 15 min" are two numbers of one time
        take(regex, (...found) => { res[key] = (is_added ? res[key] ?? 0 : 0) + convert(...found) })
    })

    // "3x12", "3 sets x 12 reps", or "3 sets of 12". The reps are counted for all sets
    const times = take(/(\d+)\s*(?:sets?)?\s*(?:x|×|\*|of|@)\s*(\d+)(?:\s*(?:reps?|kali))?/, (a, b) => {
        res.sets = Math.min(Number(a), Number(b))
        res.reps = Number(a) * Number(b)
    })
    if(!times){
        take(/(\d+)\s*sets?\b/, (val) => { res.sets = Number(val) })
        take(/(\d+)\s*(?:reps?|kali|repetisi)\b/, (val) => { res.reps = Number(val) * (res.sets ?? 1) })
    }

    // "incline: 10", with the name in front
    Object.entries(labels).forEach(([key, names]) => {
        if(res[key] === undefined) take(new RegExp(`\\b(?:${names})\\b\\s*[:=]?\\s*${num}`), (val) => { res[key] = Number(val) * (key === 'reps' ? res.sets ?? 1 : 1) })
    })

    const bare = (rest.match(/\d+(?:\.\d+)?/g) ?? []).map(Number)
    if(bare.length > 0){
        if(is_timed && res.duration === undefined) res.duration = bare[0]
        else if(!is_timed && res.reps === undefined && bare.every(Number.isInteger)){
            // "12, 12, 10" are three sets
            res.reps = bare.reduce((sum, val) => sum + val, 0) * (bare.length === 1 ? res.sets ?? 1 : 1)
            if(bare.length > 1) res.sets = bare.length
        }
    }
    return Object.fromEntries(Object.entries(res).map(([key, val]) => [key, round(val)]))
}

// "Row / Rear Deltoid: 36, 25 kg" is split at the colon, and "Pull down 60 kg" at the first number or label
const splitLine = (line) => {
    const colon = line.indexOf(':')
    if(colon > 0 && !/\d/.test(line.slice(0, colon))) return [line.slice(0, colon), line.slice(colon + 1)]

    const start = line.search(new RegExp(`\\d|\\b(?:${all_labels})\\b\\s*[:=]?\\s*\\d`, 'i'))
    return start < 0 ? [line, ''] : [line.slice(0, start), line.slice(start)]
}

/**
 * Reads the notes of a workout, one exercise on each line, with the date above them if there is one
 *
 * @param {Array} rows - Rows of exercise.json
 * @param {string} text - What the user typed or pasted
 * @param {string} today - YYYY-MM-DD
 * @returns {Object} dates (every day in the notes), exercises (like the API), and unread (the lines without an exercise)
 */
export const parseNotes = (rows, text, today) => {
    const res = { dates: [], exercises: [], unread: [] }

    text.split(/\r?\n/).map(line => line.trim()).filter(Boolean).forEach(line => {
        const date = readDate(line, today)
        if(date) return !res.dates.includes(date) && res.dates.push(date)

        // A bullet, or a number like "1." in front of the name
        const [name, numbers] = splitLine(line.replace(/^(?:[-*•–]+|\d+[.)])\s+/, ''))
        const clean_name = name.replace(/[\s:,=(–-]+$/, '').trim()
        const row = findExercise(rows, clean_name)
        // Only a word is a title like "Push day", unless we know it as an exercise
        if(cleanText(clean_name) === '' || (!row && !/\d/.test(numbers))) return res.unread.push(line)

        const is_timed = row ? !row.fields.includes('reps') : false
        const found = readNumbers(numbers, is_timed)
        if(!row && Object.keys(found).length === 0) return res.unread.push(line)
        res.exercises.push({ exercise_key: row?.key ?? null, exercise_name: clean_name.slice(0, 75), ...found })
    })
    return res
}

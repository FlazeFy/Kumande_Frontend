// Every date is a YYYY-MM-DD string, counted as whole days so the timezone can't move it
const default_cycle = 28
const default_period = 5
const max_history = 6
// Shorter or longer than this is most likely a missing record, so it doesn't change the average
const min_cycle = 15
const max_cycle = 60
// Ovulation is around 14 days before the next haid
const days_after_ovulation = 14
const max_late = 30
const max_period = 15
const min_gap = 10
const total_prediction = 3

export const phase_order = ['haid', 'follicular', 'ovulation', 'luteal']

export const getDayText = (total) => `${total} ${total === 1 ? 'day' : 'days'}`
export const toDay = (val) => Math.round(Date.parse(`${val.slice(0, 10)}T00:00:00Z`) / 86400000)
export const toDate = (day) => new Date(day * 86400000).toISOString().slice(0, 10)
export const getToday = () => {
    const now = new Date()
    return toDate(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000)
}

const getAverage = (values, fallback) => {
    const used = values.slice(-max_history)
    return used.length > 0 ? Math.round(used.reduce((total, val) => total + val, 0) / used.length) : fallback
}

const getAutoLengths = (period, length) => {
    const ovulation_day = length - days_after_ovulation
    const start = Math.max(period + 1, ovulation_day - 1)
    const end = Math.max(start, Math.min(length, ovulation_day + 1))
    return { haid: period, follicular: start - 1 - period, ovulation: end - start + 1, luteal: Math.max(0, length - end) }
}

const getPhases = (start, lengths, max_day) => {
    let day = start
    return phase_order.map(name => {
        const total = Math.max(0, Math.min(lengths[name], max_day - day + 1))
        const phase = { name: name, start: day, end: day + total - 1, total: total }
        day += total
        return phase
    })
}

const buildCycle = ({ item, start, period, length, is_fixed, is_predicted }) => {
    const config = item?.phase_config
    const auto = getAutoLengths(period, length)
    let lengths = auto

    if(config){
        const { follicular, ovulation, luteal } = config
        lengths = { haid: period, follicular, ovulation, luteal: is_fixed ? Math.max(0, length - period - follicular - ovulation) : luteal }
    }
    const total = is_fixed ? length : phase_order.reduce((sum, name) => sum + lengths[name], 0)

    return {
        item: item ?? null,
        start: start,
        end: start + total - 1,
        length: total,
        period: period,
        is_fixed: is_fixed,
        is_manual: Boolean(config),
        is_predicted: is_predicted,
        phases: getPhases(start, lengths, start + total - 1)
    }
}

// Turns the saved haid into cycles with their phases. Every new haid moves the averages, so the automatic phases follow
export const getHaidSummary = (items, today_date = getToday()) => {
    const today = toDay(today_date)
    const sorted = [...items].sort((a, b) => toDay(a.start_date) - toDay(b.start_date))
    const starts = sorted.map(dt => toDay(dt.start_date))

    const lengths = starts.slice(1).map((day, idx) => day - starts[idx])
    const valid_lengths = lengths.filter(val => val >= min_cycle && val <= max_cycle)
    const periods = sorted.filter(dt => dt.end_date).map(dt => toDay(dt.end_date) - toDay(dt.start_date) + 1)
    const average_period = getAverage(periods, default_period)
    const average_cycle = Math.max(getAverage(valid_lengths, default_cycle), average_period + 1)

    const cycles = sorted.map((item, idx) => {
        const interval = lengths[idx]
        const is_latest = idx === sorted.length - 1
        const is_fixed = !is_latest && interval <= max_cycle
        const own_period = item.end_date ? toDay(item.end_date) - starts[idx] + 1 : average_period
        const period = is_latest ? own_period : Math.min(own_period, interval)
        const length = is_fixed ? interval : Math.max(average_cycle, period + 1)

        return buildCycle({ item, start: starts[idx], period, length, is_fixed, is_predicted: false })
    })

    const latest = cycles[cycles.length - 1] ?? null
    if(!latest){
        return { today, cycles, latest, average_cycle, average_period, total_cycle: 0, current: null, next_haid: null, late: 0, is_stale: false, predictions: [] }
    }

    const next_haid = latest.end + 1
    const late = Math.max(0, today - next_haid)
    const is_stale = late > max_late
    const predictions = []
    // A late haid can still start tomorrow at the earliest
    let start = today >= next_haid ? today + 1 : next_haid
    for(let i = 0; i < total_prediction && !is_stale; i++){
        predictions.push(buildCycle({ start, period: average_period, length: average_cycle, is_fixed: true, is_predicted: true }))
        start += average_cycle
    }

    const summary = { today, cycles, latest, average_cycle, average_period, total_cycle: valid_lengths.length, next_haid, late, is_stale, predictions }
    return { ...summary, current: is_stale ? null : getDayPhase(summary, today) }
}

// Most adults have a cycle of 21 to 35 days and a haid of up to 7 days. One cycle is not enough to call it unusual
export const getCycleFlags = ({ average_cycle, average_period, total_cycle }) => ({
    is_unusual_cycle: total_cycle >= 2 && (average_cycle < 21 || average_cycle > 35),
    is_long_haid: average_period > 7
})

// The phase of one day, or null when there is no data for it
export const getDayPhase = (summary, day) => {
    const cycle = [...summary.cycles, ...summary.predictions].filter(dt => dt.start <= day).pop()
    if(!cycle) return null

    const phase = cycle.phases.find(dt => dt.start <= day && dt.end >= day)
    if(phase){
        return { name: phase.name, cycle: cycle, day: day - cycle.start + 1, is_estimated: cycle.is_predicted || day > summary.today }
    }
    // Late, the luteal phase goes on until the next haid is added
    if(cycle === summary.latest && !summary.is_stale && day <= summary.today){
        return { name: 'luteal', cycle: cycle, day: day - cycle.start + 1, is_estimated: true }
    }
    return null
}

// The rules of the API, checked first so the user knows what to fix. Returns the message or null
export const getHaidError = (form, items, today_date = getToday()) => {
    if(!form.start_date) return 'Pick the first day of your haid'

    const start = toDay(form.start_date)
    const today = toDay(today_date)
    const end = form.end_date ? toDay(form.end_date) : null
    if(start > today || (end && end > today)) return "The date can't be in the future"
    if(end && end < start) return "The last day can't be before the first day"
    if(end && end - start + 1 > max_period) return `One haid can't be longer than ${max_period} days here. Check the dates, and see a doctor if they are right`

    const overlap = items.some(dt => {
        if(dt.id === form.id) return false
        const other_start = toDay(dt.start_date)
        const other_end = dt.end_date ? toDay(dt.end_date) : other_start
        return start <= other_end && other_start <= (end ?? start)
    })
    if(overlap) return 'These dates overlap with another haid you saved'

    const is_too_close = items.some(dt => dt.id !== form.id && Math.abs(toDay(dt.start_date) - start) < min_gap)
    return is_too_close ? `This is less than ${min_gap} days from another haid you saved. Edit that one instead` : null
}

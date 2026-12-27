import { getTimezone } from './register.js'

// The API stores UTC. Some answers say so (2026-12-25T01:00:00.000000Z), some leave it out (2026-12-25 01:00:00)
export const parseUTCDatetime = (val) => {
    const is_without_zone = typeof val === 'string' && /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(val.trim())
    return new Date(is_without_zone ? `${val.trim().replace(' ', 'T')}Z` : val)
}

// For a request that counts by day or month, "timezone=%2B07%3A00". The API stores UTC, so it needs this to know when the day of the user starts
export const getTimezoneQuery = () => `timezone=${encodeURIComponent(getTimezone())}`

// The calendar day for the user, as a whole number like in haid.js. A plain date (2026-12-25) has no timezone, so it stays that day
export const getLocalDay = (val) => {
    if(!val) return null
    if(/^\d{4}-\d{2}-\d{2}$/.test(val)) return Date.parse(`${val}T00:00:00Z`) / 86400000

    const date = parseUTCDatetime(val)
    const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
    return Number.isNaN(day) ? null : day
}

// "26 Dec", or with other options. The day is a whole number, so the timezone can't move it
export const getDayLabel = (day, options = { day: 'numeric', month: 'short' }) => new Date(day * 86400000).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' })

const cache_key = 'assistant_guide'
const cache_time = 5 * 60 * 1000
const platform = 'web'

const isRow = (dt) => dt && typeof dt.path === 'string' && typeof dt.intro === 'string' && Array.isArray(dt.tips)

const fetchRows = async (url) => {
    // Without a limit, an API that never answers also keeps the fallback away
    const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout?.(5000) })
    if(!response.ok) throw new Error(`${url} answered ${response.status}`)

    const result = await response.json()
    const rows = [].concat(result.data ?? result).filter(dt => isRow(dt) && dt.platform === platform)
    if(rows.length === 0) throw new Error(`${url} has no guide`)

    return rows
}

export const getCachedGuide = () => {
    try {
        const { time, rows } = JSON.parse(sessionStorage.getItem(cache_key))
        return Date.now() - time < cache_time ? rows : null
    } catch (error) {
        return null
    }
}

export const loadGuide = async () => {
    const cached = getCachedGuide()
    if(cached) return cached

    // The static file is written by `npm run guide`
    const rows = await fetchRows(`${process.env.GATSBY_API_URL}/api/v1/assistant_guide?platform=${platform}`)
        .catch(() => fetchRows('/assistant_guide.json'))

    try {
        sessionStorage.setItem(cache_key, JSON.stringify({ time: Date.now(), rows: rows }))
    } catch (error) {
        // The storage is full or blocked, so it is fetched again on the next page
    }
    return rows
}

// "/dashboard/?tab=1#top" becomes "/dashboard"
export const normalizePath = (path) => {
    const clean = String(path ?? '').split(/[?#]/)[0].replace(/\/+/g, '/').replace(/\/$/, '')

    return clean.startsWith('/') ? clean : `/${clean}`
}

// Pages below the path, never the path itself
const isBelow = (path, parent) => path !== parent && path.startsWith(parent === '/' ? '/' : `${parent}/`)

// Exact path first, then the longest prefix. The role is only checked on the path that won, so a page never gets the text of another page.
// Returns null if there is no guide, the mascot stays hidden then
export const matchGuide = (rows, path, role) => {
    const target = normalizePath(path)
    const list = rows.map(dt => ({ ...dt, path: normalizePath(dt.path) }))
    const exact = list.filter(dt => dt.match_type === 'exact' && dt.path === target)
    const prefix = list.filter(dt => dt.match_type === 'prefix' && isBelow(target, dt.path))
    const longest = Math.max(...prefix.map(dt => dt.path.length))
    const found = exact.length > 0 ? exact : prefix.filter(dt => dt.path.length === longest)

    return found.find(dt => dt.role === role) ?? found.find(dt => dt.role === 'default') ?? null
}

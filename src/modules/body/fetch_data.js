// Nothing saved yet is a 404. Every other failure must stay an error, otherwise missing data would look safe
export const fetchData = (path, token) => fetch(`${process.env.GATSBY_API_URL}/api/v1${path}`, {
    headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`
    }
}).then(res => {
    if(res.status === 404) return null
    if(!res.ok) throw new Error(`${path} answered ${res.status}`)
    return res.json().then(result => result.data)
})

// For a list. An API that doesn't have the route yet is also a 404, and that must not look like an empty list
export const fetchRows = (path, token) => fetch(`${process.env.GATSBY_API_URL}/api/v1${path}`, {
    headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`
    }
}).then(res => res.json().then(result => {
    if(res.status === 404 && result.status === 'failed') return []
    if(!res.ok || !Array.isArray(result.data)) throw new Error(`${path} answered ${res.status}`)
    return result.data
}))

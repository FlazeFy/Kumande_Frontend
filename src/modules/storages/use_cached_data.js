import { useCallback, useEffect, useState } from 'react'
import { getLocal, storeLocal } from './local'
import { fetchData } from '../body/fetch_data'

const getCached = (key) => {
    try {
        return JSON.parse(getLocal(key))
    } catch (error) {
        return null
    }
}

// Loads one endpoint and keeps the answer as <ctx>_sess, which is shown when a later request fails.
// status : loading, ready (data is null when nothing is saved yet), cached, or error
export default function useCachedData(path, ctx) {
    const [state, setState] = useState({ status: 'loading', data: null })
    const token = getLocal("token_key")

    const reload = useCallback(() => fetchData(path, token)
        .then(data => {
            storeLocal(`${ctx}_sess`, JSON.stringify(data ?? null))
            setState({ status: 'ready', data: data ?? null })
        })
        .catch(() => {
            const cached = getCached(`${ctx}_sess`)
            setState(cached ? { status: 'cached', data: cached } : { status: 'error', data: null })
        }), [path, ctx, token])

    useEffect(() => {
        reload()
    }, [reload])

    return { ...state, reload }
}

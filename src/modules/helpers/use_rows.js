import { useCallback, useEffect, useMemo, useState } from "react"

import { getLocal } from "../storages/local"

/**
 * A list of the API. One list that fails doesn't stop the others on the same page
 *
 * @param {Function} load - Gets the token and returns a promise of the rows. Keep it the same between renders, with useCallback or outside the component
 * @returns {Object} status (loading, error, or ready), rows, and refresh()
 */
export default function useRows(load) {
    const token = getLocal("token_key")
    const [data, setData] = useState({ status: 'loading', rows: [] })

    const refresh = useCallback(() => load(token)
        .then(rows => setData({ status: 'ready', rows }))
        .catch(() => setData({ status: 'error', rows: [] })), [load, token])

    useEffect(() => {
        refresh()
    }, [refresh])

    return useMemo(() => ({ ...data, refresh }), [data, refresh])
}

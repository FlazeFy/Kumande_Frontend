import { useCallback, useEffect, useMemo, useState } from "react"

import bodyRuleTokens from "../../design_token/variable/body_rule.json"
import { getListData, getSingleData } from "../helpers/converter"
import useIngredient from "../ingredient/use_ingredient"
import { getLocal } from "../storages/local"
import { checkIngredient } from "./check_ingredient"
import { getReadings } from "./metric"

const isRule = (dt) => dt && ['safe', 'warning', 'prohibited'].includes(dt.level) && ['metric', 'status', 'trait', 'reason'].every(key => typeof dt[key] === 'string')

// Nothing saved yet is a 404. Every other failure must stay an error, otherwise missing data would look safe
const fetchData = (path, token) => fetch(`${process.env.GATSBY_API_URL}/api/v1${path}`, {
    headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${token}`
    }
}).then(res => {
    if(res.status === 404) return null
    if(!res.ok) throw new Error(`${path} answered ${res.status}`)
    return res.json().then(result => result.data)
})

/**
 * The body info and allergies of the user, ready to be compared with a main ingredient
 *
 * @returns {Object} index for the ingredient field, status (loading, error, or ready), check(name, consume_name), and refresh()
 */
export default function useBodyCheck() {
    const index = useIngredient()
    const token = getLocal("token_key")
    const [data, setData] = useState({ status: 'loading', readings: {}, allergies: [] })
    const [rules, setRules] = useState(bodyRuleTokens)

    const refresh = useCallback(() => Promise.all([fetchData('/user/body_info', token), fetchData('/analytic/allergic', token)])
        .then(([body, allergies]) => setData({ 
            status: 'ready', 
            readings: getReadings(getSingleData(body)), 
            allergies: (getListData(allergies) ?? []).map(dt => dt.allergic_context) 
        }))
        .catch(() => setData({ status: 'error', readings: {}, allergies: [] })), [token])

    useEffect(() => {
        refresh()

        // The built-in rules are used until the API has them
        fetchData('/body_rule', token)
            .then(result => {
                const rows = (getListData(result) ?? []).filter(isRule)
                if(rows.length > 0) setRules(rows)
            })
            .catch(() => {})
    }, [refresh, token])

    const check = useCallback((name, consume_name) => checkIngredient({ index, rules, readings: data.readings, allergies: data.allergies, name, consume_name }), [index, rules, data])

    return useMemo(() => ({ index, status: data.status, check, refresh }), [index, data.status, check, refresh])
}

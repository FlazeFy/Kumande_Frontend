import { useCallback, useEffect, useMemo, useState } from "react"

import bodyRuleTokens from "../../design_token/variable/body_rule.json"
import { getListData, getSingleData } from "../helpers/converter"
import { getDayPhase } from "../helpers/haid"
import useIngredient from "../ingredient/use_ingredient"
import { getLocal } from "../storages/local"
import { checkIngredient } from "./check_ingredient"
import { getReadings } from "./metric"
import { fetchData } from "./fetch_data"
import useHaidRelation from "./use_haid_relation"

const isRule = (dt) => dt && ['safe', 'warning', 'prohibited'].includes(dt.level) && ['metric', 'status', 'trait', 'reason'].every(key => typeof dt[key] === 'string')

/**
 * The body info, allergies, and haid phase of the user, ready to be compared with a main ingredient
 *
 * @param {Object} own_summary - Result of getHaidSummary, for a page that already loaded the haid
 * @returns {Object} index for the ingredient field, status (loading, error, or ready), readings, allergies, gender, haid (from useHaidRelation), refresh(),
 * and check(name, consume_name, day). The day is a whole number like in haid.js, and today when it is left out
 */
export default function useBodyCheck(own_summary) {
    const haid = useHaidRelation(own_summary)
    const index = useIngredient()
    const token = getLocal("token_key")
    const [data, setData] = useState({ status: 'loading', readings: {}, allergies: [], gender: null })
    const [rules, setRules] = useState(bodyRuleTokens)

    const refresh = useCallback(() => Promise.all([fetchData('/user/body_info', token), fetchData('/analytic/allergic', token)])
        .then(([body, allergies]) => setData({ 
            status: 'ready', 
            readings: getReadings(getSingleData(body)), 
            gender: getSingleData(body)?.gender ?? null,
            allergies: (getListData(allergies) ?? []).map(dt => dt.allergic_context) 
        }))
        .catch(() => setData({ status: 'error', readings: {}, allergies: [], gender: null })), [token])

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

    const check = useCallback((name, consume_name, day) => checkIngredient({ 
        index, rules, readings: data.readings, allergies: data.allergies, name, consume_name, 
        phase: haid.summary ? getDayPhase(haid.summary, day ?? haid.summary.today) : null, phase_rules: haid.food_rules 
    }), [index, rules, data, haid])

    return useMemo(() => ({ index, status: data.status, readings: data.readings, allergies: data.allergies, gender: data.gender, haid, check, refresh }), [index, data, haid, check, refresh])
}

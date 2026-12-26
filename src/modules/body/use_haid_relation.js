import { useCallback, useEffect, useMemo, useState } from "react"

import haidFoodRuleTokens from "../../design_token/variable/haid_food_rule.json"
import haidMetricRuleTokens from "../../design_token/variable/haid_metric_rule.json"
import { getListData } from "../helpers/converter"
import { getHaidSummary } from "../helpers/haid"
import { getLocal } from "../storages/local"
import { fetchData } from "./fetch_data"

const isText = (...values) => values.every(val => typeof val === 'string')
const isFoodRule = (dt) => dt && isText(dt.phase, dt.trait, dt.title, dt.reason) && ['good', 'limit'].includes(dt.effect)
const isMetricRule = (dt) => dt && isText(dt.moment, dt.metric, dt.text) && ['reading', 'now'].includes(dt.kind) && ['info', 'watch', 'doctor'].includes(dt.level)

/**
 * The haid of the user, with the rules that connect a phase to food and to body numbers
 *
 * @param {Object} own_summary - Result of getHaidSummary, for a page that already loaded the haid
 * @returns {Object} summary (null without any haid, or when it could not be loaded), status (loading, error, or ready, to know which of the two),
 * food_rules, metric_rules, and refresh()
 */
export default function useHaidRelation(own_summary) {
    const token = getLocal("token_key")
    const is_own = own_summary !== undefined
    const [data, setData] = useState({ status: is_own ? 'ready' : 'loading', items: [] })
    // The built-in rules are used until the API has them
    const [rules, setRules] = useState({ food: haidFoodRuleTokens, metric: haidMetricRuleTokens })

    // Without the haid there are only no phase tips. The check of the body numbers doesn't need it
    const refresh = useCallback(() => fetchData('/haid', token)
        .then(result => setData({ status: 'ready', items: getListData(result) ?? [] }))
        .catch(() => setData({ status: 'error', items: [] })), [token])

    useEffect(() => {
        if(!is_own) refresh()
    }, [is_own, refresh])

    useEffect(() => {
        fetchData('/haid/rule', token)
            .then(result => {
                const food = (getListData(result?.food) ?? []).filter(isFoodRule)
                const metric = (getListData(result?.metric) ?? []).filter(isMetricRule)
                if(food.length > 0 && metric.length > 0) setRules({ food, metric })
            })
            .catch(() => {})
    }, [token])

    return useMemo(() => {
        const summary = is_own ? own_summary : getHaidSummary(data.items)
        return { summary: summary?.latest ? summary : null, status: data.status, food_rules: rules.food, metric_rules: rules.metric, refresh }
    }, [is_own, own_summary, data, rules, refresh])
}

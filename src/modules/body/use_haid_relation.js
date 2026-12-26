import { useEffect, useMemo, useState } from "react"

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
 * @returns {Object} summary (null without any haid, or when it could not be loaded), food_rules, and metric_rules
 */
export default function useHaidRelation(own_summary) {
    const token = getLocal("token_key")
    const is_own = own_summary !== undefined
    const [items, setItems] = useState([])
    // The built-in rules are used until the API has them
    const [rules, setRules] = useState({ food: haidFoodRuleTokens, metric: haidMetricRuleTokens })

    useEffect(() => {
        // Without the haid there are only no phase tips. The check of the body numbers doesn't need it
        if(!is_own) fetchData('/haid', token).then(result => setItems(getListData(result) ?? [])).catch(() => {})
    }, [is_own, token])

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
        const summary = is_own ? own_summary : getHaidSummary(items)
        return { summary: summary?.latest ? summary : null, food_rules: rules.food, metric_rules: rules.metric }
    }, [is_own, own_summary, items, rules])
}

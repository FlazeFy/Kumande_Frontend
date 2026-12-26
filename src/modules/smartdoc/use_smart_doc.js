import { useCallback, useEffect, useMemo, useState } from "react"

import numberFoodRuleTokens from "../../design_token/variable/number_food_rule.json"
import retestRuleTokens from "../../design_token/variable/retest_rule.json"
import symptomTokens from "../../design_token/variable/symptom.json"
import symptomMetricRuleTokens from "../../design_token/variable/symptom_metric_rule.json"
import { fetchData, fetchRows } from "../body/fetch_data"
import { getCycleAlerts, getPhaseFoods, getReadingNotes } from "../body/haid_relation"
import useBodyCheck from "../body/use_body_check"
import { getToday, toDay } from "../helpers/haid"
import { getLocal } from "../storages/local"
import { getBriefing } from "./briefing"
import { getFoodLinks } from "./food_link"
import { countIngredients, getMeals } from "./meals"
import { getPlan } from "./plan_check"
import { getRetests } from "./retest"
import { getSymptomPatterns } from "./symptom_pattern"

// HbA1c looks back 90 days from the test, and the test itself can be a few months old
const history_days = 200
const day_length = 86400000

const getRange = () => {
    const now = Date.now()
    const toISO = (time) => encodeURIComponent(new Date(time).toISOString())
    return { first_day: toDay(getToday()) - history_days + 1, query: `?from=${toISO(now - history_days * day_length)}&to=${toISO(now + day_length)}` }
}
const getTests = (token) => fetchData('/user/my_body_history', token).then(result => result?.body_info ?? [])

// { status : loading, error, or ready, rows, refresh() }. One list that fails doesn't stop the others
const useRows = (load) => {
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

/**
 * Everything of SmartDoc. The API only stores the data, all the findings are made here and never saved
 *
 * @returns {Object} body (from useBodyCheck), sources (meals, schedule, symptoms, and tests, each with a status and refresh()), 
 * today, first_day (of the loaded meals and symptoms), meals, eaten (of countIngredients), links, plan, patterns, retests, alerts, notes (of getReadingNotes), briefing, and refresh() for the body, allergy, and haid data
 */
export default function useSmartDoc() {
    const [range] = useState(getRange)
    const body = useBodyCheck()
    const meal_rows = useRows(useCallback((token) => fetchRows(`/consume/range${range.query}`, token), [range]))
    const symptoms = useRows(useCallback((token) => fetchRows(`/symptom${range.query}`, token), [range]))
    const schedule = useRows(useCallback((token) => fetchRows('/schedule/meal', token), []))
    const tests = useRows(getTests)
    const { index, readings, gender, haid, check, status } = body

    return useMemo(() => {
        const now = new Date()
        const today = toDay(getToday())
        const is_body = status === 'ready'
        const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
        const isAllergy = (name) => check(name).reasons.some(dt => dt.title.startsWith('Allergy'))

        const meals = getMeals(meal_rows.rows, index)
        const eaten = countIngredients(meals)
        const links = getFoodLinks({ rules: numberFoodRuleTokens, readings, meals, tests: tests.rows, gender, first_day: range.first_day })
        const plan = is_body ? getPlan({ schedule: schedule.rows, index, today, now: time, check, eaten: new Map(eaten.map(dt => [dt.name, dt.total])) }) : []
        const patterns = getSymptomPatterns({ 
            symptoms: symptoms.rows, tokens: symptomTokens, rules: symptomMetricRuleTokens, meals, readings, summary: haid.summary, today, now: now.getTime(),
            isKnown: (dt) => (dt.foods ?? [dt]).every(food => isAllergy(food.name))
        })
        const phase = haid.summary?.current?.name
        const phase_food = phase && is_body && Object.keys(readings).length > 0 ? 
            getPhaseFoods({ rows: index.rows, rules: haid.food_rules, phase, check }).find(dt => dt.effect === 'good' && dt.picks.length > 0) : null

        const alerts = getCycleAlerts({ rules: haid.metric_rules, readings, summary: haid.summary })
        const retests = getRetests({ rules: retestRuleTokens, readings, tests: tests.rows, gender, summary: haid.summary, today })

        return {
            body, today, first_day: range.first_day, meals, eaten, links, plan, patterns, retests, alerts,
            sources: { meals: meal_rows, symptoms, schedule, tests },
            // What the user can change on the other MedStory pages
            refresh: () => Promise.all([body.refresh(), haid.refresh(), tests.refresh()]),
            notes: getReadingNotes({ rules: haid.metric_rules, readings, summary: haid.summary }),
            briefing: getBriefing({ readings, links, plan, patterns, meals, check, today, phase_food, is_haid: Boolean(haid.summary), alerts, retests })
        }
    }, [body, status, index, readings, gender, haid, check, range, meal_rows, symptoms, schedule, tests])
}

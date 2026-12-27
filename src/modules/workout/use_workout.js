import { useCallback, useMemo, useState } from "react"

import exerciseTokens from "../../design_token/variable/exercise.json"
import { fetchData, fetchRows } from "../body/fetch_data"
import { getSingleData } from "../helpers/converter"
import { getToday, toDay } from "../helpers/haid"
import useRows from "../helpers/use_rows"
import { toNumber } from "./exercise"
import { getPlanWeek, readWorkouts } from "./week"

const day_length = 86400000

const getQuery = (days) => {
    const now = Date.now()
    const toISO = (time) => encodeURIComponent(new Date(time).toISOString())
    return `?from=${toISO(now - days * day_length)}&to=${toISO(now + day_length)}`
}
const getPlans = (token) => fetchRows('/workout/plan', token)
// The weight as a list of one, so it loads like the others
const getWeight = (token) => fetchData('/user/body_info', token).then(result => [toNumber(getSingleData(result)?.weight)].filter(val => val > 0))

/**
 * The workouts and the weekly plan. The API only stores what the user did, every total is counted here and never saved
 *
 * @param {number} days - How far back the workouts are loaded
 * @returns {Object} today, sources (workouts, plans, and weight, each with a status and refresh()), weight (kg, or null), workouts (of readWorkouts), and plan_week (of getPlanWeek)
 */
export default function useWorkout(days) {
    const [query] = useState(() => getQuery(days))
    const workouts = useRows(useCallback((token) => fetchRows(`/workout${query}`, token), [query]))
    const plans = useRows(getPlans)
    const weight = useRows(getWeight)

    return useMemo(() => {
        const today = toDay(getToday())
        const kg = weight.rows[0] ?? null
        const read = readWorkouts(exerciseTokens, workouts.rows, kg)
        return { today, sources: { workouts, plans, weight }, weight: kg, workouts: read, plan_week: getPlanWeek({ rows: exerciseTokens, plans: plans.rows, workouts: read, today }) }
    }, [workouts, plans, weight])
}

// The meals of the same days, to show next to the calories burned
export const useMeals = (days) => {
    const [query] = useState(() => getQuery(days))
    return useRows(useCallback((token) => fetchRows(`/consume/range${query}`, token), [query]))
}

import { useEffect, useState } from "react"

import mainIngredientTokens from "../../design_token/variable/main_ingredient.json"
import { getLocal } from "../storages/local"
import { createIndex } from "./match_ingredient"

const isRow = (dt) => dt && typeof dt.name === 'string' && Array.isArray(dt.aliases) && Array.isArray(dt.dishes)

let default_index

// An API without the traits, or an ingredient of the user. Null means that nothing is known about it, so it can't be called safe
const addTraits = (rows) => {
    const traits = new Map(mainIngredientTokens.map(dt => [dt.name, dt.traits]))
    return rows.map(dt => ({ ...dt, traits: Array.isArray(dt.traits) ? dt.traits : traits.get(dt.name) ?? null }))
}

// Starts with the built-in list, so the suggestions never wait. The list of the API also has what the user added
export default function useIngredient() {
    const token = getLocal("token_key")
    const [index, setIndex] = useState(() => default_index ??= createIndex(mainIngredientTokens))

    useEffect(() => {
        let is_mounted = true

        fetch(`${process.env.GATSBY_API_URL}/api/v1/main_ingredient`, {
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${token}`
            }
        })
            .then(res => res.ok ? res.json() : null)
            .then(result => {
                const rows = Array.isArray(result?.data) ? result.data.filter(isRow) : []
                if(is_mounted && rows.length > 0) setIndex(createIndex(addTraits(rows)))
            })
            .catch(() => {})

        return () => { is_mounted = false }
    },[token])

    return index
}

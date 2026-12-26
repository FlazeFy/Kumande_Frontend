import React, { useMemo, useState } from "react"

// Font awesome icon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheck, faPlus } from "@fortawesome/free-solid-svg-icons"

// Variable. Only a few ingredients of main_ingredient.json, because the whole list is too big for the first page
import bodyRuleTokens from "../design_token/variable/body_rule.json"
import sampleTokens from "../design_token/variable/landing_check.json"

// Modules
import { checkIngredient } from "../modules/body/check_ingredient"
import { getReadings } from "../modules/body/metric"
import { createIndex } from "../modules/ingredient/match_ingredient"

// Molecules
import { body_levels, ComponentBodyReason } from "../molecules/body_check"

const index = createIndex(sampleTokens.map(dt => ({ ...dt, aliases: [], dishes: [] })))
const numbers = { gout: 7.8, blood_pressure: '150/95', cholesterol: 245, blood_glucose: 130, hemoglobin: 11 }
const all_readings = getReadings(numbers)
const allergy = 'Shrimp'

// The same rules as for a signed in user, with a made up person
export default function ComponentLandingCheck() {
    const [picked, setPicked] = useState(['gout', 'blood_pressure', allergy])
    const [food, setFood] = useState('Beef liver')

    const results = useMemo(() => {
        const readings = Object.fromEntries(Object.entries(all_readings).filter(([key]) => picked.includes(key)))
        return sampleTokens.map(({ name }) => checkIngredient({ index, rules: bodyRuleTokens, readings, allergies: picked.includes(allergy) ? [allergy] : [], name }))
    }, [picked])
    const result = results.find(dt => dt.name === food)
    const { label, tone, icon } = body_levels[result.level]

    const toggle = (key) => setPicked(picked.includes(key) ? picked.filter(dt => dt !== key) : [...picked, key])
    const options = [...Object.entries(all_readings).map(([key, { metric, text }]) => ({ key, text: `${metric.name} ${text}` })), { key: allergy, text: `Allergic to ${allergy.toLowerCase()}` }]

    return (
        <section className="landing-section" id="check">
            <h2>Know before the first bite</h2>
            <p className="landing-lead">When you add a meal, Kumande compares its main ingredient with your body numbers and allergies, and tells you why. Change this sample person and see the answers move.</p>
            <div className="check-grid">
                <div className="card-box is-blue">
                    <h3 id="check-person">This person has</h3>
                    <div className="demo-foods" role="group" aria-labelledby="check-person">
                        {
                            options.map(({ key, text }) => (
                                <button type="button" key={key} aria-pressed={picked.includes(key)} onClick={() => toggle(key)}>
                                    <FontAwesomeIcon icon={picked.includes(key) ? faCheck : faPlus} fixedWidth/> {text}
                                </button>
                            ))
                        }
                    </div>
                </div>
                <div className="card-box">
                    <h3 id="check-food">Can they have</h3>
                    <div className="check-foods" role="group" aria-labelledby="check-food">
                        {
                            results.map(({ name, level }) => (
                                <button type="button" key={name} aria-pressed={food === name} onClick={() => setFood(name)}>
                                    {name} <span className={`level-chip is-${body_levels[level].tone}`}>{level === 'safe' ? 'Safe' : body_levels[level].label}</span>
                                </button>
                            ))
                        }
                    </div>
                </div>
                <div className={`body-check is-${tone || 'neutral'}`} data-level={result.level} role="status">
                    <h3>{result.name}</h3>
                    <p className="check-level"><FontAwesomeIcon icon={icon}/> {label}</p>
                    <ComponentBodyReason result={result}/>
                    {result.level === 'empty' && <p>Pick at least one body number. Without one, Kumande never calls a food safe.</p>}
                    <p className="body-check-note">Only a guide from the numbers and the main ingredient. It doesn't replace a doctor.</p>
                </div>
            </div>
        </section>
    )
}

import React, { useState } from "react"

// Variable
import haidFoodRuleTokens from "../design_token/variable/haid_food_rule.json"
import haidPhaseTokens from "../design_token/variable/haid_phase"

// Modules
import { getHaidSummary, phase_order } from "../modules/helpers/haid"

// Molecules
import ComponentPhaseRing from "../molecules/phase_ring"

// A made up haid of 5 days in a cycle of 28 days, so the ring is the same on every day
const cycle = getHaidSummary([{ start_date: '2026-03-01', end_date: '2026-03-05' }], '2026-03-01').latest
const effects = [{ key: 'good', title: 'Good to eat' }, { key: 'limit', title: 'Better to limit' }]

export default function ComponentLandingHaid() {
    const [selected, setSelected] = useState(phase_order[0])

    const phase = cycle.phases.find(dt => dt.name === selected)
    const day = phase.start - cycle.start + Math.ceil(phase.total / 2)

    return (
        <section className="landing-section" id="haid">
            <div className="haid-band">
                <div className="haid-band-ring">
                    <ComponentPhaseRing cycle={cycle} day={day}>
                        <span>Day</span>
                        <b>{day}</b>
                        <span>of {cycle.length}</span>
                    </ComponentPhaseRing>
                </div>
                <div>
                    <h2>Eat along with your haid</h2>
                    <p className="landing-lead">Save the first day of your haid (period). Kumande estimates the phase you're in, what helps in it, and when the next one starts.</p>
                    <div className="phase-tabs" role="group" aria-label="Phase">
                        {
                            phase_order.map(name => (
                                <button type="button" key={name} className={`is-${name}`} aria-pressed={selected === name} onClick={() => setSelected(name)}>
                                    <i></i>{haidPhaseTokens[name].name}
                                </button>
                            ))
                        }
                    </div>
                    <div aria-live="polite">
                        <p className="phase-summary">{haidPhaseTokens[selected].summary}</p>
                        <dl className="haid-band-food">
                            {
                                effects.map(({ key, title }) => (
                                    <div key={key}>
                                        <dt>{title}</dt>
                                        <dd>{haidFoodRuleTokens.filter(dt => dt.phase === selected && dt.effect === key).map(dt => <span className={key === 'good' ? 'level-chip is-good' : 'level-chip'} key={dt.trait}>{dt.title}</span>)}</dd>
                                    </div>
                                ))
                            }
                        </dl>
                    </div>
                    <p className="card-caption">Food that doesn't fit your body numbers or allergies is left out. The dates are estimates, so don't use them as birth control.</p>
                </div>
            </div>
        </section>
    )
}

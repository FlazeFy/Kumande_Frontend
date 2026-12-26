import React from "react"
import haidPhaseTokens from "../design_token/variable/haid_phase"

// The haid phase of a day, with its color of the calendar as a dot. The whole chip in that color would look like a good or bad result.
// phase is the result of getDayPhase
export default function ComponentPhaseChip({phase}) {
    return <span className={`level-chip phase-chip is-${phase.name}`}><i></i>{haidPhaseTokens[phase.name].name}{phase.name !== 'haid' && ' phase'}{phase.is_estimated && ', estimated'}</span>
}

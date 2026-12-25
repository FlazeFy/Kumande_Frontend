import React from 'react'
import haidPhaseTokens from '../design_token/variable/haid_phase'
import { getDayText } from '../modules/helpers/haid'

// The four phases of one cycle next to each other, as wide as their days
export default function ComponentPhaseBar({phases, is_with_label}) {
    const used = phases.filter(dt => dt.total > 0)

    return (
        <div className={is_with_label ? 'phase-bar is-with-label' : 'phase-bar'} role='img' aria-label={used.map(dt => `${haidPhaseTokens[dt.name].name} ${getDayText(dt.total)}`).join(', ')}>
            {used.map(dt => <span key={dt.name} className={`is-${dt.name}`} style={{flexGrow: dt.total}} title={`${haidPhaseTokens[dt.name].name}, ${getDayText(dt.total)}`}>{is_with_label && dt.total}</span>)}
        </div>
    )
}

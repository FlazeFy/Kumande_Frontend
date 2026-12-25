import React, { useId } from "react"

// Half circle gauge. percentage is the used part, the hatch is what's left
export default function ComponentHalfGauge({percentage, title, caption, tone, label}) {
    const hatch_id = useId()
    const used = Math.max(0, Math.min(100, percentage))
    const status = tone ? `is-${tone}` : percentage > 100 ? "is-danger" : percentage >= 75 ? "is-warning" : ""
    const arc = "M 30 130 A 100 100 0 0 1 230 130"

    return (
        <div className="half-gauge">
            <svg viewBox="0 0 260 146" role="img" aria-label={label ?? `${Math.round(percentage)}% used. ${title} ${caption}`}>
                <defs>
                    <pattern id={hatch_id} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
                        <line x1="0" y1="0" x2="0" y2="7" stroke="var(--blackColor)" strokeOpacity="0.28" strokeWidth="1.6"/>
                    </pattern>
                </defs>
                <path d={arc} fill="none" stroke={`url(#${hatch_id})`} strokeWidth="34"/>
                <path className={`half-gauge-value ${status}`} d={arc} fill="none" strokeWidth="34" pathLength="100" strokeDasharray={`${used} 200`}/>
            </svg>
            <div className="half-gauge-text">
                <p className="card-value">{title}</p>
                <p className="card-caption">{caption}</p>
            </div>
        </div>
    )
}

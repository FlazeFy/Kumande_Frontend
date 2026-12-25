import React from "react"

// Progress as a row of segments. value and max share the same unit
export default function ComponentSegmentBar({value, max, label, total = 16}) {
    const ratio = max > 0 ? value / max : 0
    const filled = Math.min(total, Math.round(ratio * total))

    return (
        <div className={ratio > 1 ? "segment-bar is-over" : "segment-bar"} role="progressbar" aria-label={label} aria-valuenow={Math.round(ratio * 100)} aria-valuemin={0} aria-valuemax={100}>
            {
                Array.from({ length: total }, (_, idx) => <span key={idx} className={idx < filled ? "is-filled" : ""}/>)
            }
        </div>
    )
}

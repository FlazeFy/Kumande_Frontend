import React from "react"

// Space between two slices, in percent of the ring
const gap = 1.4

// Small donut that sits next to its text. slices : [{ value, color, title }]. A full ring is total, or else the sum of the slices.
// label is read by a screen reader, children is the text in the middle
export default function ComponentDonut({slices, total, label, children}) {
    const filled = slices.filter(slice => slice.value > 0)
    const full = total ?? filled.reduce((sum, slice) => sum + slice.value, 0)
    let start = 0

    return (
        <span className="donut">
            <svg viewBox="0 0 100 100" role="img" aria-label={label}>
                <circle className="donut-track" cx="50" cy="50" r="42"/>
                {
                    filled.map((slice, idx) => {
                        const length = Math.min(100, slice.value / full * 100)
                        const offset = start
                        start += length

                        return (
                            <circle key={idx} cx="50" cy="50" r="42" pathLength="100" transform="rotate(-90 50 50)" style={{stroke: slice.color}}
                                strokeDasharray={`${filled.length > 1 ? Math.max(0.6, length - gap) : length} 100`} strokeDashoffset={-offset}>
                                {slice.title && <title>{slice.title}</title>}
                            </circle>
                        )
                    })
                }
            </svg>
            <span className="donut-text" aria-hidden="true">{children}</span>
        </span>
    )
}

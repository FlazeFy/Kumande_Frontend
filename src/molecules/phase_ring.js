import React from 'react'

const radius = 84
const round = 2 * Math.PI * radius
const gap = 5

// One cycle as a ring, starting at the top. The dot is the current day
export default function ComponentPhaseRing({cycle, day, children}) {
    const total = Math.max(cycle.length, day ?? 0)
    const angle = day ? ((day - 0.5) / total) * 2 * Math.PI - Math.PI / 2 : null

    return (
        <div className='phase-ring'>
            <svg viewBox='0 0 200 200' aria-hidden='true'>
                <circle className='phase-ring-base' cx='100' cy='100' r={radius}/>
                <g transform='rotate(-90 100 100)'>
                    {
                        cycle.phases.filter(dt => dt.total > 0).map(dt => (
                            <circle key={dt.name} className={`is-${dt.name}`} cx='100' cy='100' r={radius}
                                strokeDasharray={`${Math.max(1, (dt.total / total) * round - gap)} ${round}`}
                                strokeDashoffset={-((dt.start - cycle.start) / total) * round - gap / 2}/>
                        ))
                    }
                </g>
                {angle !== null && <circle className='phase-ring-day' cx={100 + radius * Math.cos(angle)} cy={100 + radius * Math.sin(angle)} r='9'/>}
            </svg>
            <div className='phase-ring-text'>{children}</div>
        </div>
    )
}

import React from "react"
import ComponentSubNav from "../molecules/subnav"

const items = [
    { url: '/workout/overview', name: 'Overview' },
    { url: '/workout/log', name: 'Workout Log' },
    { url: '/workout/plan', name: 'Weekly Plan' }
]

export default function ComponentWorkoutSubNav({active}) {
    return <ComponentSubNav active={active} label="Workout menu" items={items}/>
}

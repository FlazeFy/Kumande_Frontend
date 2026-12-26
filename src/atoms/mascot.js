import React, { useState } from "react"

export const mascot_name = 'Kuma'

// The poses that have a PNG in static/images/mascot, see gatsby-node.js. The style guide doesn't know them
const drawn_poses = typeof __MASCOT_POSES__ === 'undefined' ? [] : __MASCOT_POSES__ // eslint-disable-line no-undef

const ink = 'var(--blackColor)'
const fur = 'var(--primaryColor)'
const fur_line = '#0079AB'

// The center of each paw, from the left of the picture
const paws = {
    idle: [[27, 88], [73, 88]],
    talking: [[27, 88], [87, 70]],
    thinking: [[27, 88], [62, 84]],
    happy: [[13, 62], [87, 62]],
    waving: [[27, 88], [88, 52]]
}

const Eyes = ({pose}) => {
    if(pose === 'happy') return <path d="M31 58q5.5-8 11 0M58 58q5.5-8 11 0" fill="none" stroke={ink} strokeWidth="3.6" strokeLinecap="round"/>

    const [move_x, move_y] = pose === 'thinking' ? [1.6, -2] : [-1.4, -1.6]

    return [36.5, 63.5].map(x => (
        <g key={x}>
            <circle cx={x} cy="56" r="5.4" fill={ink}/>
            <circle cx={x + move_x} cy={56 + move_y} r="2" fill="#FFF"/>
        </g>
    ))
}

const Mouth = ({pose}) => {
    if(pose === 'talking') return <ellipse className="mascot-mouth" cx="50" cy="75.5" rx="4.6" ry="4.4" fill="#A33A30"/>
    if(pose === 'happy') return <path d="M42 71.5h16q-1.5 9-8 9t-8-9z" fill="#A33A30"/>
    if(pose === 'thinking') return <path d="M46.5 75.5h6" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round"/>
    return <path d="M44 72.5q3 4 6 0q3 4 6 0" fill="none" stroke={ink} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"/>
}

/**
 * This component used for showing the mascot. It is only a decoration, so the text next to it must explain itself
 * @component
 * @example
 * ```
 * <ComponentMascot pose='waving'/>
 * ```
 * @param {Object} props - The props object
 * @param {string} props.pose - idle, talking, thinking, happy, or waving
 *
 * @returns {React.Element}
 */
export default function ComponentMascot({pose = 'idle'}) {
    const [isBroken, setIsBroken] = useState(false)
    // One missing pose shows the idle picture, a mix of two drawing styles would look like two characters
    const drawn = drawn_poses.includes(pose) ? pose : drawn_poses.includes('idle') ? 'idle' : null

    if(drawn && !isBroken){
        return <img className="mascot" src={`/images/mascot/${mascot_name.toLowerCase()}-${drawn}.png`} alt="" draggable="false" onError={() => setIsBroken(true)}/>
    }

    const [left, right] = paws[pose] ?? paws.idle

    // The drawing keeps its colors in dark mode, or its eyes turn white
    return (
        <svg className={`mascot is-${pose}`} data-bs-theme="light" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
            <g stroke={fur_line} strokeWidth="2">
                <circle cx="20" cy="42" r="10.5" fill={fur}/>
                <circle cx="80" cy="42" r="10.5" fill={fur}/>
            </g>
            <circle cx="19" cy="41" r="5" fill="var(--primarySoftBG)"/>
            <circle cx="81" cy="41" r="5" fill="var(--primarySoftBG)"/>
            <ellipse cx="50" cy="64" rx="36" ry="29" fill={fur} stroke={fur_line} strokeWidth="2"/>
            <ellipse cx="50" cy="73" rx="16" ry="12" fill="#FFF"/>
            <ellipse cx="50" cy="66" rx="4.6" ry="3.4" fill={ink}/>
            <circle cx="24.5" cy="69" r="5" fill="var(--dangerSoftBG)"/>
            <circle cx="75.5" cy="69" r="5" fill="var(--dangerSoftBG)"/>
            <Eyes pose={pose}/>
            <Mouth pose={pose}/>
            {/* The bowl of rice on its head */}
            <path d="M30 21q-1-8 7-9q2-8 11-7q7-4 12 3q9-1 9 7q3 2 1 6z" fill="#FFF" stroke="#C96F00" strokeWidth="2" strokeLinejoin="round"/>
            <path d="M42 13l3 2M52 10l3-1M59 15l2 3M49 17l3 0" fill="none" stroke="var(--warningSoftBG)" strokeWidth="2" strokeLinecap="round"/>
            <path d="M25 21h50q-1 13-13 18h-24q-12-5-13-18z" fill="var(--warningBG)" stroke="#C96F00" strokeWidth="2" strokeLinejoin="round"/>
            <path d="M31 26q2 6 7 9" fill="none" stroke="var(--warningMistBG)" strokeWidth="3" strokeLinecap="round"/>
            <g fill={fur} stroke={fur_line} strokeWidth="2">
                <circle cx={left[0]} cy={left[1]} r="8.5"/>
                <circle className="mascot-paw" cx={right[0]} cy={right[1]} r="8.5"/>
            </g>
        </svg>
    )
}

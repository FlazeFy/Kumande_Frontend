import React from "react"

const alert_levels = {
    doctor: { label: 'Ask a doctor', tone: 'danger' },
    watch: { label: 'Watch this', tone: 'warning' },
    info: { label: 'Good to know', tone: '' }
}

/**
 * What the body numbers mean in the haid phase of today
 * @param {Array} props.alerts - Result of getCycleAlerts
 */
export default function ComponentCycleAlert({alerts}) {
    return alerts.length > 0 && (
        <ul className='cycle-alert'>
            {
                alerts.map(({ level, title, text }) => (
                    <li key={`${title}_${text}`} className={`is-${alert_levels[level].tone || 'neutral'}`} data-level={level}>
                        <span className={`level-chip is-${alert_levels[level].tone}`}>{alert_levels[level].label}</span> <b>{title}</b>
                        <p>{text}</p>
                    </li>
                ))
            }
        </ul>
    )
}

import React from "react"
import ComponentHalfGauge from "./half_gauge"
import ComponentTextMessageNoData from "../atoms/text_message_no_data"

/**
 * One body measurement : its status, a gauge or custom content, and the analyze summary
 *
 * @param {string} props.title - Measurement name
 * @param {string} props.status - Status text, e.g. Normal
 * @param {string} props.tone - good, warning, or danger
 * @param {string|number} props.value - Null when it was never measured
 * @param {string} props.unit - Text under the value
 * @param {number} props.percentage - Position between the lower and upper limit
 * @param {string} props.range - The normal range
 * @param {string} props.summary - Optional sentence from the analyze service
 * @param {Array} props.notes - Optional sentences about the haid phase of the test
 */
export default function ComponentVitalCard({title, status, tone, value, unit, percentage, range, summary, notes = [], children}) {
    return (
        <section className="vital-card">
            <div className="card-head">
                <h3 className="card-title">{title}</h3>
                {value && <span className={`level-chip is-${tone}`}>{status}</span>}
            </div>
            {
                value ?
                    <>
                        {children ?? <ComponentHalfGauge percentage={percentage} tone={tone} title={value} caption={unit} label={`${title} ${value} ${unit}, ${status}`}/>}
                        <p className="card-caption">{range}</p>
                        {summary && <p className="vital-summary">{summary}</p>}
                        {notes.map(text => <p className="vital-summary" key={text}>{text}</p>)}
                    </>
                :
                    <ComponentTextMessageNoData is_with_image={false} message="No Data Found"/>
            }
        </section>
    )
}

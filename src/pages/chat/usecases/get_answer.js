import React from 'react'
import ComponentAnswerChart from '../../../molecules/answer_chart'
import ComponentMarkdown from '../../../molecules/markdown'

const route_names = { api: 'Kumande API', query: 'Your data', chart: 'Chart' }

export default function GetAnswer({answer, onopen}) {
    const { reply, intent_label, charts, mentions, routes } = answer

    return (
        <div className='chat-answer'>
            {intent_label && <span className='level-chip'>{intent_label}</span>}
            <ComponentMarkdown text={reply} mentions={mentions} onopen={onopen}/>
            {charts.map((chart, idx) => <ComponentAnswerChart chart={chart} key={idx}/>)}
            {
                routes.length > 0 &&
                    <details className='chat-routes'>
                        <summary>How I got this</summary>
                        <ul>{routes.map((dt, idx) => <li key={idx}><b>{route_names[dt.type] ?? 'Step'}</b> {dt.label}{dt.detail && <code>{dt.detail}</code>}</li>)}</ul>
                    </details>
            }
        </div>
    )
}

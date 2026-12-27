import React, { useMemo, useState } from 'react'
import Chart from 'react-apexcharts'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faChartSimple, faTable } from '@fortawesome/free-solid-svg-icons'
import { formatValue, getChartProps, getChartType, max_color } from '../modules/chat/chart'
import useTheme from '../modules/helpers/use_theme'

const type_names = { pie: 'Pie', bar: 'Bar', line: 'Line' }

// The colors of the mode that is on now
const getColors = () => {
    const style = getComputedStyle(document.documentElement)
    const get = (name) => style.getPropertyValue(name).trim()
    return { 
        series: Array.from({ length: max_color }, (_, idx) => get(`--chart${idx + 1}`)), 
        ink: get('--blackColor'), text: get('--darkColor'), line: get('--lineColor'), surface: get('--whiteColor') 
    }
}

// chart is the result of readChart. It can always be read as a table too
export default function ComponentAnswerChart({chart}) {
    const { title, labels, series, format, note } = chart
    const theme = useTheme()
    // More series than colors can't be told apart
    const is_drawn = series.length <= max_color
    const [isTable, setIsTable] = useState(!is_drawn)
    const type = getChartType(chart)
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const drawing = useMemo(() => getChartProps(chart, getColors(), window.innerWidth < 576, window.matchMedia('(prefers-reduced-motion: reduce)').matches), [chart, theme])
    // The colors of the marks are next to the names. One series is already named by the title
    const legend = type === 'pie' ? labels.map((name, idx) => ({ name, value: formatValue(series[0].data[idx], format) })) : series.length > 1 ? series : []

    return (
        <figure className='answer-chart'>
            <figcaption>
                <h3>{title}</h3>
                {
                    is_drawn && 
                        <button type='button' className='btn btn-light' onClick={() => setIsTable(!isTable)}>
                            <FontAwesomeIcon icon={isTable ? faChartSimple : faTable}/> {isTable ? 'Show chart' : 'Show table'}
                        </button>
                }
            </figcaption>
            {
                isTable ?
                    <div className='markdown-table' role='region' aria-label={`Table : ${title}`} tabIndex='0'>
                        <table>
                            <thead><tr><th scope='col'>Name</th>{series.map((dt, idx) => <th scope='col' className='is-number' key={idx}>{dt.name}</th>)}</tr></thead>
                            <tbody>
                                {labels.map((name, idx) => <tr key={idx}><th scope='row'>{name}</th>{series.map((dt, key) => <td className='is-number' key={key}>{formatValue(dt.data[idx], format)}</td>)}</tr>)}
                            </tbody>
                        </table>
                    </div>
                :
                    <>
                        {/* A new chart for each mode, because it keeps its first colors */}
                        <div role='img' aria-label={`${type_names[type]} chart : ${title}. Press Show table to read the numbers.`} style={{ minHeight: drawing.height }}>
                            <Chart key={theme} type={drawing.type} series={drawing.series} options={drawing.options} height={drawing.height} width='100%'/>
                        </div>
                        {
                            legend.length > 0 &&
                                <ul className={type === 'pie' ? 'chart-legend' : 'chart-legend is-row'}>
                                    {legend.map((dt, idx) => <li key={idx}><i style={{ background: `var(--chart${idx + 1})` }}/><span>{dt.name}</span>{dt.value && <b>{dt.value}</b>}</li>)}
                                </ul>
                        }
                    </>
            }
            {note && <p className='card-caption'>{note}</p>}
        </figure>
    )
}

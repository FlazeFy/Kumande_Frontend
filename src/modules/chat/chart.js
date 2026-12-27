// More than this can't be told apart by color
export const max_color = 6
const max_column = 6
const max_column_label = 12

const full = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 })
const short = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

const getText = (val, number, format) => {
    if(val === null || val === undefined || val === '' || !Number.isFinite(Number(val))) return '-'
    const text = number.format(Math.abs(val))
    return `${Number(val) < 0 ? '-' : ''}${format === 'currency' ? `Rp. ${text}` : format === 'percent' ? `${text}%` : text}`
}
export const formatValue = (val, format) => getText(val, full, format)
// For the axis, 12500000 is 12.5M
export const formatShort = (val, format) => getText(val, short, format)

// A total of MySQL can come as a text
const toNumber = (val) => val === null || val === '' || typeof val === 'boolean' || !Number.isFinite(Number(val)) ? null : Number(val)

/**
 * Null when a chart of the API can't be drawn, so one wrong chart doesn't take the answer down
 *
 * @param {Object} row - { type, title, labels, series, format, note }
 */
export const readChart = (row) => {
    const labels = Array.isArray(row?.labels) ? row.labels.map(dt => String(dt ?? '-')) : []
    const series = (Array.isArray(row?.series) ? row.series : [])
        .filter(dt => Array.isArray(dt?.data) && dt.data.length === labels.length)
        .map((dt, idx) => ({ name: String(dt.name || `Series ${idx + 1}`), data: dt.data.map(toNumber) }))
    if(!['pie', 'bar', 'line'].includes(row?.type) || labels.length === 0 || series.length === 0 || !series.some(dt => dt.data.some(val => val !== null))) return null

    return {
        type: row.type, title: String(row.title || 'Chart'), labels, series,
        format: ['currency', 'percent'].includes(row.format) ? row.format : 'number', note: row.note ? String(row.note) : null
    }
}

// A pie can't show a negative part, or more parts than there are colors. A bar can
export const getChartType = ({ type, series }) => {
    if(type !== 'pie') return type
    const [{ data }] = series
    return data.length <= max_color && data.every(val => val !== null && val >= 0) && data.some(val => val > 0) ? 'pie' : 'bar'
}

export const isHorizontal = (labels) => labels.length > max_column || labels.some(dt => dt.length > max_column_label)

/**
 * The props of ApexCharts
 *
 * @param {Object} chart - Result of readChart
 * @param {Object} colors - series (a list), text, line, and surface. Real colors, because the chart also mixes them
 * @param {boolean} is_small - For a phone
 * @param {boolean} is_still - The user doesn't want movement
 * @returns {Object} type, series, options, and height
 */
export const getChartProps = (chart, colors, is_small = false, is_still = false) => {
    const { labels, series, format } = chart
    const type = getChartType(chart)
    const label_style = { colors: colors.text, fontSize: '12px' }
    const base = {
        chart: { fontFamily: 'Poppins, sans-serif', background: 'transparent', foreColor: colors.text, toolbar: { show: false }, zoom: { enabled: false }, animations: { enabled: !is_still } },
        colors: colors.series,
        // The same color as the legend
        fill: { opacity: 1 },
        dataLabels: { enabled: false },
        legend: { show: false }
    }

    if(type === 'pie'){
        const [{ data }] = series
        const total = data.reduce((sum, val) => sum + val, 0)
        return {
            type: 'donut', height: 240, series: data,
            options: {
                ...base, labels, stroke: { width: 2, colors: [colors.surface] },
                tooltip: { y: { formatter: val => `${formatValue(val, format)} (${Math.round(val / total * 100)}%)` } },
                plotOptions: { pie: { expandOnClick: false, donut: { size: '66%', labels: {
                    show: true, name: { color: colors.text, fontSize: '13px' }, value: { color: colors.ink, fontSize: '20px', fontWeight: 600, formatter: val => formatShort(val, format) },
                    total: { show: true, showAlways: false, label: format === 'percent' ? 'All' : 'Total', color: colors.text, formatter: () => formatShort(total, format) }
                } } } }
            }
        }
    }

    const is_flat = type === 'bar' && isHorizontal(labels)
    const value_axis = { labels: { style: label_style, formatter: val => formatShort(val, format) } }
    const names = { categories: labels, axisBorder: { show: false }, axisTicks: { show: false } }
    const grid = { borderColor: colors.line, xaxis: { lines: { show: is_flat } }, yaxis: { lines: { show: !is_flat } }, padding: { top: -16, bottom: -4 } }
    const tooltip = { shared: !is_flat, intersect: is_flat, y: { formatter: val => formatValue(val, format) } }

    if(type === 'line'){
        return {
            type: 'line', height: 260, series,
            options: {
                ...base, grid, tooltip, stroke: { curve: 'straight', width: 2 },
                markers: { size: labels.length > 14 ? 0 : 4, strokeWidth: 2, strokeColors: colors.surface, hover: { size: 6 } },
                xaxis: { ...names, tickAmount: Math.min(labels.length - 1, is_small ? 3 : 6) || undefined, labels: { style: label_style, rotate: 0, hideOverlappingLabels: true } },
                yaxis: { ...value_axis, tickAmount: 4, forceNiceScale: true }
            }
        }
    }

    return {
        type: 'bar', height: is_flat ? labels.length * (series.length * 18 + 14) + 50 : 260, series,
        options: {
            // The gap between bars that touch
            ...base, grid, tooltip, stroke: { show: series.length > 1, width: 2, colors: ['transparent'] },
            plotOptions: { bar: { horizontal: is_flat, borderRadius: 4, borderRadiusApplication: 'end', barHeight: '18px', columnWidth: series.length > 1 ? '70%' : '24px' } },
            ...(is_flat ?
                { xaxis: { ...names, ...value_axis, tickAmount: is_small ? 2 : 4 }, yaxis: { labels: { style: label_style, maxWidth: is_small ? 110 : 180 } } }
            : 
                { xaxis: { ...names, labels: { style: label_style } }, yaxis: { ...value_axis, tickAmount: 4, forceNiceScale: true } })
        }
    }
}

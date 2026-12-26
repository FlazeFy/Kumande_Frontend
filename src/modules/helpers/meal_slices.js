// Same order as the other donuts, checked for color blind readers
const colors = ['var(--primaryColor)', 'var(--dangerBG)', 'var(--primaryLightBG)', 'var(--successBG)', 'var(--warningBG)']

export const getSum = (rows) => rows.reduce((sum, row) => sum + row.value, 0)

// Slices of a donut from rows of { name, value }. More slices than colors can't be told apart, so the smallest meals share one
export const getMealSlices = (rows, max = colors.length) => {
    if(rows.length <= max) return rows.map((row, idx) => ({ ...row, color: colors[idx] }))

    const sorted = [...rows].sort((a, b) => b.value - a.value)
    const rest = sorted.slice(max - 1)
    return [
        ...sorted.slice(0, max - 1).map((row, idx) => ({ ...row, color: colors[idx] })),
        { name: `${rest.length} other meals`, value: getSum(rest), color: 'var(--placeholderColor)' }
    ]
}

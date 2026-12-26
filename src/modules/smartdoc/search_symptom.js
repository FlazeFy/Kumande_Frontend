import { cleanText, isAlmost } from '../ingredient/match_ingredient.js'

// Shorter words are only searched at the start of a word, otherwise "ha" finds "shaking"
const min_inside = 4
const byName = (a, b) => a.localeCompare(b, 'en')

const isFound = (text, words) => {
    const clean = ` ${cleanText(text)}`
    return words.every(word => clean.includes(word.length < min_inside ? ` ${word}` : word))
}

// "hedache", or "nausia" in "nausea or vomiting"
const isTypo = (text, search) => {
    const clean = cleanText(text)
    return search.length >= min_inside && [clean, ...clean.split(' ')].some(dt => isAlmost(dt, search, search.length > 6 ? 2 : 1))
}

const search = (rows, getText) => rows.map(row => ({ row, matched: getText(row) })).filter(dt => dt.matched)

/**
 * The symptoms for what the user typed so far, grouped by type. The types and the symptoms in them are sorted by name
 *
 * @param {Array} rows - Rows of symptom.json
 * @param {string} text - In any language of the aliases. It can also be a type. Without a text, all rows are returned
 * @returns {Array} { name, items : [{ row, matched }] }, matched is the alias that fits, so "gatal" explains why it shows "Itching or rash"
 */
export const searchSymptoms = (rows, text) => {
    const clean = cleanText(text)
    const words = clean.split(' ').filter(Boolean)
    const find = (isMatch) => search(rows, row => [row.name, ...row.aliases, row.group].find(isMatch))
    const found = find(dt => isFound(dt, words))
    const results = found.length > 0 ? found : search(rows, row => [row.name, ...row.aliases].find(dt => isTypo(dt, clean)))

    return [...new Set(results.map(dt => dt.row.group))].sort(byName).map(name => ({
        name,
        items: results
            .filter(dt => dt.row.group === name)
            .sort((a, b) => byName(a.row.name, b.row.name))
            .map(({ row, matched }) => ({ row, matched: row.aliases.includes(matched) ? matched : null }))
    }))
}

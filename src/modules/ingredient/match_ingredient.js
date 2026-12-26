const max_phrase = 5
const max_detect = 5
const max_search = 8
const negations = ['tanpa', 'no', 'non', 'without']

// "Tomatoes" and "tomato" are the same word
const getSingular = (word) => {
    if(word.length < 4 || !word.endsWith('s') || word.endsWith('ss')) return word
    if(word.endsWith('ies')) return `${word.slice(0, -3)}y`
    return /(sh|ch|x|o)es$/.test(word) ? word.slice(0, -2) : word.slice(0, -1)
}

// "Café-Latté" becomes "cafe latte"
export const cleanText = (val) => String(val ?? '').normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const getWords = (val) => cleanText(val).split(' ').filter(Boolean).map(getSingular)
export const normalizeName = (val) => getWords(val).join(' ')

const addTo = (map, key, row) => {
    const rows = map.get(key) ?? []
    if(!rows.includes(row)) map.set(key, [...rows, row])
}

// Build it once for each list, not on every key press
export const createIndex = (rows) => {
    const names = new Map()
    const dishes = new Map()
    const terms = []

    rows.forEach(row => {
        [row.name, ...row.aliases].forEach(text => {
            addTo(names, normalizeName(text), row)
            terms.push({ row, text, clean: cleanText(text), is_name: true })
        })
        row.dishes.forEach(text => {
            addTo(dishes, normalizeName(text), row)
            terms.push({ row, text, clean: cleanText(text), is_name: false })
        })
    })

    return { rows, names, dishes, terms }
}

// The ingredient with exactly this name, in any of its languages
export const findIngredient = (index, text) => index.names.get(normalizeName(text))?.[0] ?? null

// Walks through the words, the longest phrase first. So "kacang hijau" is a mung bean, and not a peanut
const scan = (words, getRows, is_negated = true) => {
    const found = []
    let start = 0

    while(start < words.length){
        let size = Math.min(max_phrase, words.length - start)
        let rows = []
        for(; size > 0; size--){
            rows = getRows(words.slice(start, start + size))
            if(rows.length > 0) break
        }
        if(!is_negated || !negations.includes(words[start - 1])) found.push(...rows)
        start += Math.max(size, 1)
    }

    return found
}

// The ingredients that are probably in a meal, from its name only
export const detectIngredients = (index, consume_name) => {
    const getNames = (words) => index.names.get(words.join(' ')) ?? []
    const found = scan(getWords(consume_name), words => {
        const key = words.join(' ')
        const direct = getNames(words)
        const dish = index.dishes.get(key) ?? []
        if(direct.length > 0) return [...direct, ...dish]
        // "Bubur ayam" is a dish of rice, but its name also has the chicken
        return dish.length > 0 ? [...dish, ...scan(words, getNames)] : []
    })

    return [...new Set(found)].slice(0, max_detect)
}

// These names are mostly something else in a sentence : a date, a bit, the air, or your own liver
const unclear_words = ['date', 'bit', 'air', 'liver', 'kidney', 'ati', 'usus', 'paru', 'otak', 'lidah', 'buah', 'fruit']
const unclear_phrases = /\bblood sugars?\b|\bgula darah\b/gi

// The ingredients that are named in a sentence, like a question. Without the dishes, because those are only a guess
export const findNamesInText = (index, text) => {
    const rows = scan(getWords(String(text ?? '').replace(unclear_phrases, ' ')), words => unclear_words.includes(words.join(' ')) ? [] : index.names.get(words.join(' ')) ?? [], false)
    return [...new Set(rows)]
}

// How many letters are different. Only used for typing mistakes, so it stops above the limit
export const isAlmost = (a, b, limit) => {
    if(Math.abs(a.length - b.length) > limit) return false

    let prev = Array.from({ length: b.length + 1 }, (_, idx) => idx)
    for(let i = 1; i <= a.length; i++){
        const row = [i]
        for(let j = 1; j <= b.length; j++){
            row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
        }
        prev = row
    }
    return prev[b.length] <= limit
}

const getScore = ({ clean, is_name }, search) => {
    const score = clean === search ? 8 : clean.startsWith(search) ? 6 : ` ${clean}`.includes(` ${search}`) ? 4 : clean.includes(search) ? 2 : 0
    // The ingredient itself comes before a dish that is made of it
    return score > 0 && !is_name ? score - 1.5 : score
}

// The best ingredients for what the user typed so far. "matched" is the text that fits, so "ayam" explains why it shows "Chicken"
export const searchIngredients = (index, text) => {
    const search = cleanText(text)
    if(search.length < 2) return []

    const getBest = (getTermScore) => {
        const best = new Map()
        index.terms.forEach(term => {
            const score = getTermScore(term)
            const old = best.get(term.row)
            if(score > 0 && (!old || score > old.score)) best.set(term.row, { row: term.row, matched: term.text, score, size: term.clean.length })
        })
        return [...best.values()].sort((a, b) => b.score - a.score || a.size - b.size).slice(0, max_search)
    }

    const results = getBest(term => getScore(term, search))
    if(results.length > 0 || search.length < 4) return results

    const limit = search.length > 6 ? 2 : 1
    return getBest(term => term.is_name && isAlmost(term.clean, search, limit) ? 1 : 0)
}

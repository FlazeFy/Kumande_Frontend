import { detectIngredients, findIngredient, normalizeName } from '../ingredient/match_ingredient.js'
import { getPhaseTips } from './haid_relation.js'

const levels = ['safe', 'warning', 'prohibited']

// An allergy for a whole group of food. The milk of a plant is not dairy, so only the traits count here
const allergy_groups = [
    { terms: ['milk', 'dairy', 'lactose', 'susu', 'laktosa', 'susu sapi', 'cow milk', 'dairy product', 'produk susu'], prohibited: ['dairy'] },
    { terms: ['egg', 'telur', 'telor'], prohibited: ['egg'] },
    { terms: ['fish', 'ikan'], prohibited: ['fish'] },
    { terms: ['seafood', 'makanan laut', 'boga bahari'], prohibited: ['fish', 'shellfish'] },
    { terms: ['shellfish', 'kerang kerangan', 'crustacean'], prohibited: ['shellfish'] },
    { terms: ['shrimp', 'prawn', 'udang', 'crab', 'kepiting', 'lobster', 'clam', 'kerang', 'squid', 'cumi', 'cumi cumi'], warning: ['shellfish'] },
    { terms: ['gluten', 'wheat', 'gandum', 'terigu', 'flour', 'wheat flour', 'tepung terigu', 'celiac'], prohibited: ['gluten'] },
    { terms: ['soy', 'soybean', 'kedelai', 'soya'], prohibited: ['soy'] },
    { terms: ['peanut', 'kacang tanah'], prohibited: ['peanut'] },
    { terms: ['kacang'], prohibited: ['peanut'], warning: ['tree_nut'] },
    { terms: ['nut', 'kacang kacangan', 'peanut and nut'], prohibited: ['peanut', 'tree_nut'] },
    { terms: ['tree nut'], prohibited: ['tree_nut'] },
    { terms: ['sesame', 'wijen'], prohibited: ['sesame'] }
].map(dt => ({ ...dt, terms: dt.terms.map(normalizeName) }))

const isInText = (text, term) => ` ${normalizeName(text)} `.includes(` ${term} `)

// "Udang dan kepiting" are two allergies
const splitAllergies = (allergies) => allergies
    .flatMap(text => String(text ?? '').split(/[,;/&+]|\bdan\b|\band\b/i))
    .map(text => text.trim())
    .filter(text => normalizeName(text) !== '')

// A meal can have more than its main ingredient, so an allergy is also searched in the name of the consume
const getAllergyReason = (index, allergy, name, consume_name, main, others) => {
    const term = normalizeName(allergy)
    const known = findIngredient(index, allergy)
    const groups = allergy_groups.filter(dt => dt.terms.includes(term))
    const rows = main ? [main, ...others.filter(row => row !== main)] : others
    const found = { prohibited: null, warning: null }
    const add = (level, text) => { found[level] = found[level] ?? text }

    rows.forEach(row => {
        const place = row === main ? 'the main ingredient' : 'in the name of this consume'
        const has = (traits = []) => traits.some(trait => row.traits?.includes(trait))

        if(row === known || (groups.length === 0 && (isInText(row.name, term) || (known && isInText(row.name, normalizeName(known.name)))))) add('prohibited', `${row.name} is ${place}.`)
        else if(groups.some(dt => has(dt.prohibited))) add('prohibited', `${row.name} is ${place}, and it is made of or mostly comes with ${allergy.toLowerCase()}.`)
        else if(groups.some(dt => has(dt.warning))) add('warning', `${row.name} is ${place}. It is from the same family, so ask your doctor if you can have it.`)
    })

    // The word is there, but it can be a part of something else, like the peanut in "kacang panjang"
    if(isInText(name, term)) add(main ? 'warning' : 'prohibited', `"${allergy}" is in the name of the main ingredient.`)
    if(isInText(consume_name, term)) add(known && !rows.includes(known) ? 'warning' : 'prohibited', `"${allergy}" is in the name of this consume.`)

    const level = found.prohibited ? 'prohibited' : found.warning ? 'warning' : null
    return level && { level, title: `Allergy : ${allergy}`, text: found[level] }
}

// Glucose and HbA1c often have the same reason, so it is shown once with both numbers
const mergeReasons = (reasons) => {
    const merged = []
    reasons.forEach(dt => {
        const same = merged.find(old => old.level === dt.level && old.text === dt.text)
        if(same) same.title = `${same.title} and ${dt.title}`
        else merged.push({ ...dt })
    })
    return merged.sort((a, b) => levels.indexOf(b.level) - levels.indexOf(a.level))
}

/**
 * Compares one main ingredient with the latest body info and the allergies of the user
 *
 * level is one of
 * - prohibited, warning, safe
 * - unknown : the ingredient is not in our list, so nobody can say it is safe
 * - empty : the user has no body number yet. Not being an allergy is not enough to call it safe
 *
 * tips come from the haid phase of that day. They never change the level
 */
export const checkIngredient = ({ index, rules, readings, allergies, name, consume_name, phase, phase_rules = [] }) => {
    const main = findIngredient(index, name)
    const allergy_list = splitAllergies(allergies)
    const others = allergy_list.length > 0 ? detectIngredients(index, consume_name) : []
    const total = Object.keys(readings).length

    const reasons = mergeReasons([
        ...allergy_list.map(allergy => getAllergyReason(index, allergy, name, consume_name, main, others)).filter(Boolean),
        ...rules
            .filter(rule => main?.traits?.includes(rule.trait) && readings[rule.metric]?.status === rule.status)
            .map(rule => {
                const { metric, text, status } = readings[rule.metric]
                return { level: rule.level, title: `${metric.name} ${text}, ${status}`, text: rule.reason }
            })
    ])

    const worst = Math.max(...reasons.map(dt => levels.indexOf(dt.level)), 0)
    const level = worst > 0 ? levels[worst] : !main?.traits ? 'unknown' : total === 0 ? 'empty' : 'safe'

    return { name: main?.name ?? String(name ?? '').trim(), level, reasons: level === 'unknown' ? [] : reasons, total, total_allergy: allergy_list.length,
        phase: phase ?? null, tips: phase ? getPhaseTips({ rules: phase_rules, phase: phase.name, traits: main?.traits, level }) : [] }
}

import { getDayLabel } from '../helpers/date.js'
import { findNamesInText } from '../ingredient/match_ingredient.js'
import { critical_texts, getLinkText, getMealCount, getNumberTitle } from './briefing.js'
import { getWeekDay } from './plan_check.js'
import { getSuspectText } from './report.js'

// Change it when more is sent or saved, or when it goes to someone else. Then every user is asked again
// The API has the same number for the company it uses now. 1 and 2 are older texts, from before the chat was saved
export const consent_version = 3
export const max_question = 500
const max_fact = 60
const max_text = 600
const max_food = 10
const max_plan = 6
const max_check = 5

// What the user can share. A fact that uses two of them is only sent when both are allowed
export const ask_parts = [
    { key: 'number', name: 'Body numbers', text: 'Your latest numbers, their dates, and when to test again' },
    { key: 'symptom', name: 'Symptoms', text: 'What you felt, how often, and the pattern that was found' },
    { key: 'cycle', name: 'Haid', text: 'Your phase, and the average length of your cycle and haid' },
    { key: 'allergy', name: 'Allergies', text: 'The names in your allergy list' },
    { key: 'food', name: 'Food', text: 'The ingredients you eat most or planned, without the names of your meals' }
]

const levels = { prohibited: 'Prohibited', warning: 'Warning', safe: 'Safe to consume', unknown: "Can't be checked", empty: 'Not checked yet' }
const date_options = { day: 'numeric', month: 'long', year: 'numeric' }
const getDate = (day) => getDayLabel(day, date_options)

// The answer of the rules for one food. The reasons show body numbers and allergies, so the food needs their permission too
const getCheckFact = (result, title) => {
    const reasons = result.reasons.map(dt => `${dt.title}. ${dt.text}`)
    if(result.level === 'safe') reasons.push(`The rules found nothing against it in ${result.total} body ${result.total === 1 ? 'number' : 'numbers'}${result.total_allergy > 0 ? ' and the allergies' : ''}.`)
    if(result.level === 'unknown') reasons.push('This food is not in the list, so the rules have no answer.')
    if(result.level === 'empty') reasons.push('There is no body number yet, so the rules have no answer.')
    return { parts: ['food', 'number', 'allergy'], text: `${title}. Answer of the rules : ${levels[result.level]}. ${reasons.join(' ')}` }
}

const getNumberFacts = ({ readings, notes, links, retests, alerts, summary }) => {
    const items = Object.entries(readings).flatMap(([key, reading]) => {
        const { day, phase, texts = [] } = notes[key] ?? {}
        const previous = links.find(dt => dt.key === key)?.previous
        return [
            { parts: ['number'], text: `${getNumberTitle(reading)}. ${reading.normal}.${day ? ` Tested on ${getDate(day)}.` : ''}${previous ? ` The test before it, on ${getDate(previous.day)}, was ${previous.reading.text}.` : ''}${reading.status === 'Very High' ? ` ${critical_texts[key] ?? 'This is far above normal, so a doctor should see it.'}` : ''}` },
            texts.length > 0 && { parts: phase ? ['number', 'cycle'] : ['number'], text: `${reading.metric.name}${phase ? `, tested in the ${phase.name} phase` : ''}. ${texts.join(' ')}` }
        ]
    })
    const dates = retests.groups.flatMap(({ day, state, items }) => items.map(dt => ({ parts: ['number'], text: `${state === 'due' ? `It is time to test ${dt.reading.metric.name} again` : `Test ${dt.reading.metric.name} again around ${getDate(day)}`}. ${dt.text}` })))
    const doctor = retests.doctor.map(dt => ({ parts: ['number'], text: `When to test ${dt.reading.metric.name} again. ${dt.text}` }))
    // An alert can come from the phase of today, so it says something about the cycle
    return [...items, ...alerts.map(dt => ({ parts: summary ? ['number', 'cycle'] : ['number'], text: `${dt.title}. ${dt.text}` })), ...dates, ...doctor]
}

const getLinkFacts = (links) => links.map(link => ({ 
    parts: ['number', 'food'], 
    text: link.state === 'ready' ? `Food before the ${link.reading.metric.name} test. ${getLinkText(link)} ${[...link.worse.reasons, ...link.better.reasons].join(' ')}`
        : link.state === 'no_food' ? `Food is usually not the main reason for ${getNumberTitle(link.reading)}.`
        : `There are not enough logged meals to say something about the food before the ${link.reading.metric.name} test.`
}))

const getSymptomFacts = (patterns, is_meal) => patterns.flatMap(({ name, total, last, urgent, need, is_searched, phase, suspects, links }) => [
    { parts: ['symptom'], text: `${name}, logged ${total} ${total === 1 ? 'time' : 'times'}, the last one on ${getDate(last.day)}.${urgent ? ` ${urgent.reason} A doctor must check it.` : ''}` },
    ...suspects.map(dt => ({ parts: ['symptom', 'food'], text: `${name} may be linked to ${dt.name}. It came ${getSuspectText(dt)}. This is a pattern, not a proof.` })),
    is_meal && is_searched && suspects.length === 0 && { parts: ['symptom', 'food'], text: need > 0 ? `${name} is not logged often enough to look for a food.` : `No food stands out before ${name.toLowerCase()}.` },
    phase && { parts: ['symptom', 'cycle'], text: `${phase.total} of the ${phase.all} days with ${name.toLowerCase()} were in the ${phase.name} phase, so the cycle can be the reason.` },
    ...links.map(dt => ({ parts: ['symptom', 'number'], text: `${name} together with ${dt.title}. ${dt.text}` }))
])

const getCycleFacts = (summary) => {
    if(!summary) return []
    const { current, average_cycle, average_period, total_cycle, late, is_stale } = summary
    return [{ parts: ['cycle'], text: `${current ? `Today is in the ${current.name} phase. ` : ''}The average cycle is ${average_cycle} days and the average haid ${average_period} days, from ${total_cycle} complete ${total_cycle === 1 ? 'cycle' : 'cycles'}.${late > 0 && !is_stale ? ` The haid is ${late} days late.` : ''}` }]
}

const getPlanFacts = (plan) => plan
    .flatMap(({ day, meals }) => meals.map(meal => ({ ...meal, day })))
    .filter(meal => ['prohibited', 'warning'].includes(meal.level))
    .slice(0, max_plan)
    .map(({ day, category, result }) => getCheckFact(result, `Planned for ${getWeekDay(day)} ${category.toLowerCase()}, a meal with ${result.name}`))

/**
 * What the AI gets. Only sentences that the rules already made, so it has nothing to decide with. 
 * Never add a name, an email, a note, or the name of a meal here
 *
 * @param {Object} data - readings, notes, links, retests, alerts, patterns, plan, allergies, meals (of countIngredients), total_meal, and summary
 * @param {Array} missing - Names of what could not be loaded, otherwise the AI would call it empty
 * @param {Array} foods - Result of check() for the foods in the question
 * @param {Array} allowed - The parts of ask_parts the user agreed to
 * @returns {Array} { id, parts, text }
 */
export const getFacts = ({ data, missing = [], foods = [], allowed }) => [
    ...foods.map(result => getCheckFact(result, `The user asks about ${result.name}`)),
    ...missing.map(name => ({ parts: [], text: `The ${name} could not be loaded now, so nothing is known about it.` })),
    ...getNumberFacts(data),
    ...getSymptomFacts(data.patterns, data.total_meal > 0),
    ...getCycleFacts(data.summary),
    data.allergies.length > 0 && { parts: ['allergy'], text: `Saved allergies : ${data.allergies.join(', ')}.` },
    ...getLinkFacts(data.links),
    ...getPlanFacts(data.plan),
    data.meals.length > 0 && { parts: ['food'], text: `Most eaten in ${getMealCount(data.total_meal)} : ${data.meals.slice(0, max_food).map(dt => `${dt.name} ${dt.total}`).join(', ')}.` }
]
    .filter(dt => dt && dt.parts.every(part => allowed.includes(part)))
    .slice(0, max_fact)
    .map((dt, idx) => ({ id: `F${idx + 1}`, parts: dt.parts, text: dt.text.trim().slice(0, max_text) }))

// The foods in a text, each with the answer of the rules
export const checkFoods = (text, { index, check }) => findNamesInText(index, text).slice(0, max_check).map(row => check(row.name))

const urgent_words = {
    crisis: /\b(suicid\w*|kill(ing)? myself|end(ing)? my life|self.?harm\w*|hurt(ing)? myself|want(ed)? to die|bunuh diri|(ingin|mau|pengen|pengin) mati|mengakhiri hidup|(menyakiti|melukai) diri)\b/i,
    emergency: /\b((chest|heart) (pain|hurts?)|pain in my chest|(nyeri|sakit) (di )?dada|(trouble|difficulty|hard|struggl\w+)( \w+){0,2} breath\w*|(can'?t|cannot|can not) breath\w*|short\w* of breath|sesak (na[pf]as|dada)|(susah|sulit) (ber)?na[pf]as|swollen (\w+ ){0,2}(face|lips?|throat|tongue)|(face|lips?|throat|tongue) (is |are )?(swelling|swollen)|(wajah|muka|bibir|lidah|tenggorokan)( \w+)? bengkak|bengkak (di )?(wajah|muka|bibir|lidah|tenggorokan)|faint(ed|ing)?|passed out|pingsan|seizures?|kejang|strokes?|vomit\w* blood|cough\w* (up )?blood|(muntah|batuk) darah|overdos\w*|overdosis)\b/i
}
const urgent_texts = {
    crisis: (name) => `I'm sorry you feel this way. You don't have to go through it alone. Please talk to someone you trust now, and call your local emergency number or a crisis line if you could hurt yourself. ${name} can't help with this, and nothing was sent.`,
    emergency: () => "If this happens now, get emergency help right away. Don't wait for an answer here, and don't drive yourself."
}

// Checked before anything is sent. Nobody with chest pain should wait for an AI
export const getUrgent = (question, name = 'SmartDoc') => {
    const type = Object.keys(urgent_words).find(key => urgent_words[key].test(question.replace(/’/g, "'")))
    return type ? { type, text: urgent_texts[type](name) } : null
}

// Questions that the facts can answer
export const getSuggestions = ({ readings, plan, patterns }, allowed) => {
    const reading = Object.values(readings).filter(dt => dt.tone !== 'good').sort((a, b) => (b.tone === 'danger') - (a.tone === 'danger'))[0]
    const meal = plan.flatMap(dt => dt.meals).find(dt => ['prohibited', 'warning'].includes(dt.level))
    // About chest pain the page only says to get help, so it is not a question to suggest
    const pattern = patterns.find(dt => !dt.is_urgent)
    const has = (...parts) => parts.every(part => allowed.includes(part))
    return [
        reading && has('number') && `What does my ${reading.metric.name} of ${reading.value}${reading.metric.unit === '%' ? '%' : ''} mean?`,
        pattern && has('symptom') && `What may be linked to my ${pattern.name.toLowerCase()}?`,
        meal && has('number', 'allergy', 'food') && `Why is ${meal.result.name} a problem for me?`,
        'What should I ask my doctor?'
    ].filter(Boolean).slice(0, 3)
}

/**
 * An answer is only shown when it names the facts it comes from. Everything else gets a fixed text of the page, and not the words of the AI
 *
 * @param {Object} data - { kind : explain, not_in_data, or ask_doctor, answer, used } of the API
 * @returns {Object} kind, text, and used (the facts)
 */
export const readAnswer = (data, facts) => {
    const used = facts.filter(dt => Array.isArray(data?.used) && data.used.includes(dt.id))
    const text = typeof data?.answer === 'string' ? data.answer.trim() : ''
    if(data?.kind === 'ask_doctor') return { kind: 'ask_doctor', text: "SmartDoc can't answer this. Medicine, treatment, and finding an illness are for a doctor or pharmacist, so please ask one.", used: [] }
    if(data?.kind !== 'explain' || used.length === 0 || text === '') return { kind: 'not_in_data', text: 'SmartDoc found nothing about this in what you share, so there is nothing to explain. Ask a doctor if it worries you.', used: [] }
    return { kind: 'explain', text, used }
}

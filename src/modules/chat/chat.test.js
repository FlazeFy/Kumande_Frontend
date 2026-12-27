import test from 'node:test'
import assert from 'node:assert/strict'
import { formatShort, formatValue, getChartProps, getChartType, isHorizontal, readChart } from './chart.js'
import { clearChat, getHistory, getPlainText, loadChat, readAnswer, readError, saveChat } from './chat.js'
import { readLink } from './mention.js'
import { answerMock } from './mock_chat.js'

const createStorage = () => {
    const data = new Map()
    return { getItem: key => data.get(key) ?? null, setItem: (key, val) => data.set(key, String(val)), removeItem: key => data.delete(key) }
}
global.sessionStorage = createStorage()
global.localStorage = createStorage()

const colors = { series: ['#1', '#2', '#3', '#4', '#5', '#6'], ink: '#000', text: '#111', line: '#222', surface: '#fff' }
const pie = (data, o) => ({ type: 'pie', title: 'x', labels: data.map((_, idx) => `L${idx}`), series: [{ name: 'Total', data }], format: 'currency', ...o })

test('only a record that the API found is a mention', () => {
    const mentions = [{ type: 'consume', id: 'Soto-Ayam', label: 'Soto Ayam' }, { type: 'budget', id: '1', label: 'December' }, { type: 'constructor', id: '1', label: 'x' }]
    const link = readLink('mention:consume/Soto-Ayam', mentions)
    assert.deepEqual([link.kind, link.url, link.label], ['mention', '/consume/Soto-Ayam', 'Soto Ayam'])
    assert.equal(readLink('mention:consume/Other', mentions).kind, 'none')
    assert.equal(readLink('mention:list/Soto-Ayam', mentions).kind, 'none')
    // Found, but without a page in this app
    assert.equal(readLink('mention:budget/1', mentions).kind, 'none')
    assert.equal(readLink('mention:constructor/1', mentions).kind, 'none')
    // The markdown writes other letters as %
    assert.equal(readLink('mention:consume/Cr%C3%A8me', [{ type: 'consume', id: 'Crème', label: 'Crème' }]).url, '/consume/Cr%C3%A8me')
    assert.equal(readLink('mention:consume/50%', mentions).kind, 'none')
})

test('a link only opens this app or a website', () => {
    assert.deepEqual(readLink('/budget'), { kind: 'inside', url: '/budget' })
    assert.equal(readLink('https://example.com').kind, 'outside')
    // eslint-disable-next-line no-script-url
    for(const href of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,x', '//example.com', '/\\example.com', '/\t/example.com', ' javascript:alert(1)', 'java\nscript:alert(1)', 'http://', 'vbscript:x', 'file:///etc', '#top', '', undefined, null]){
        assert.equal(readLink(href).kind, 'none', String(href))
    }
})

test('a chart that is wrong is left out, and the answer stays', () => {
    assert.deepEqual(readChart(pie(['100', 50, null])).series[0].data, [100, 50, null])
    for(const row of [null, {}, pie([]), pie([1], { type: 'radar' }), { ...pie([1, 2]), labels: ['one'] }, pie(['a', 'b']), pie([null])]) assert.equal(readChart(row), null)

    const answer = readAnswer({ reply: 'Hi', charts: [pie([1, 2, 3]), { type: 'pie' }], mentions: [{ type: 'consume', id: 5 }, null, { id: 1 }], routes: [{ type: 'api', label: 'x' }, {}] })
    assert.equal(answer.charts.length, 1)
    assert.deepEqual(answer.mentions, [{ type: 'consume', id: '5', label: '5', sublabel: null }])
    assert.equal(answer.routes.length, 1)
    assert.deepEqual(readAnswer({ reply: 'Hi' }), { reply: 'Hi', intent_label: null, charts: [], mentions: [], routes: [] })
    for(const data of [null, undefined, {}, { reply: ' ' }, { reply: 5 }]) assert.throws(() => readAnswer(data))
})

test('the shape of a chart follows its data', () => {
    assert.equal(getChartType(readChart(pie([1, 2, 3]))), 'pie')
    // These have no pie : a negative part, only zeros, and more parts than colors
    for(const data of [[1, -2, 3], [0, 0, 0], [1, 2, 3, 4, 5, 6, 7]]) assert.equal(getChartType(readChart(pie(data))), 'bar')

    assert.equal(isHorizontal(['a', 'b', 'c', 'd', 'e', 'f']), false)
    assert.equal(isHorizontal(['a', 'b', 'c', 'd', 'e', 'f', 'g']), true)
    assert.equal(isHorizontal(['123456789012']), false)
    assert.equal(isHorizontal(['1234567890123']), true)

    const donut = getChartProps(readChart(pie([75, 25])), colors)
    assert.deepEqual([donut.series, donut.options.labels], [[75, 25], ['L0', 'L1']])
    assert.equal(donut.options.tooltip.y.formatter(75), 'Rp. 75 (75%)')
    const bar = getChartProps(readChart({ ...pie([1, 2]), type: 'bar' }), colors)
    assert.deepEqual([bar.type, bar.options.xaxis.categories, bar.options.plotOptions.bar.horizontal], ['bar', ['L0', 'L1'], false])
    const line = getChartProps(readChart({ ...pie([1, null, 2]), type: 'line' }), colors)
    assert.deepEqual([line.type, line.series[0].data], ['line', [1, null, 2]])
})

test('numbers are short on the axis and full in the tooltip', () => {
    assert.equal(formatValue(12500000, 'currency'), 'Rp. 12,500,000')
    assert.equal(formatShort(12500000, 'currency'), 'Rp. 12.5M')
    assert.equal(formatValue(-2500.456, 'number'), '-2,500.46')
    assert.equal(formatValue(12.5, 'percent'), '12.5%')
    assert.equal(formatValue(null, 'number'), '-')
    assert.equal(formatValue(0, 'currency'), 'Rp. 0')
})

test('the history has the last 12 messages, and no failed question', () => {
    const rows = Array.from({ length: 9 }, (_, idx) => ({ id: idx, question: `Q${idx}`, status: idx === 7 ? 'failed' : 'done', answer: { reply: `A${idx}`, charts: [1] } }))
    const history = getHistory([...rows, { id: 10, question: 'Q10', status: 'waiting' }])
    assert.equal(history.length, 12)
    assert.deepEqual(history[0], { role: 'user', content: 'Q2' })
    assert.deepEqual(history[11], { role: 'assistant', content: 'A8' })
    assert.ok(!history.some(dt => dt.content === 'Q7' || dt.content === 'Q10'))
})

test('every error has a text', () => {
    assert.equal(readError(422, { status: 'error', result: { message: ['the message is too long'] } }).text, 'The message is too long')
    assert.equal(readError(422, null).can_retry, false)
    assert.match(readError(429, { message: 'Too Many Attempts.' }).text, /asking a bit fast/)
    assert.equal(readError(503, { message: 'The AI limit is reached' }).text, 'The AI limit is reached')
    for(const status of [500, 404, null]) assert.deepEqual([/couldn't get an answer/.test(readError(status, { message: 'SQLSTATE' }).text), readError(status).can_retry], [true, true])
})

test('the chat of this tab belongs to one user', () => {
    localStorage.setItem('username_key', 'first')
    const rows = [{ id: 1, question: 'a', status: 'done', answer: readAnswer({ reply: 'b', charts: [pie([1, 2, 3])], mentions: [{ type: 'consume', id: 'x', label: 'X' }] }) }, { id: 2, question: 'c', status: 'waiting' }]
    saveChat(rows, 120)
    const saved = loadChat()
    assert.deepEqual([saved.rows[0], saved.scroll], [rows[0], 120])
    assert.deepEqual([saved.rows[1].status, saved.rows[1].error.can_retry], ['failed', true])

    localStorage.setItem('username_key', 'second')
    assert.deepEqual(loadChat(), { rows: [], scroll: null })
    localStorage.setItem('username_key', 'first')
    clearChat()
    assert.deepEqual(loadChat(), { rows: [], scroll: null })
    sessionStorage.setItem('chat_sess', '{broken')
    assert.deepEqual(loadChat(), { rows: [], scroll: null })
})

test('a screen reader gets the text without marks', () => {
    assert.equal(getPlainText('You ate **3 meals**, like [Soto](mention:consume/soto).\n\n| Meal | Cal |\n| :-- | --: |\n| Soto | 300 |'), 'You ate 3 meals, like Soto. Meal Cal Soto 300')
})

test('the sample answers have the shape of the API', async () => {
    const { signal } = new AbortController()
    const ask = async (text) => answerMock(text, signal)
    const results = await Promise.all(['What did I eat yesterday?', 'Where do I spend the most: delivery, dine-in, or cooking?', 'Show my spending per month this year', '/line', '/html', '/error 429', '/error 503'].map(ask))
    const answers = results.slice(0, 5).map(dt => readAnswer(dt.body.data))
    assert.deepEqual(answers.map(dt => dt.charts.map(chart => chart.type).join()), ['', 'pie', 'bar', 'line', ''])
    assert.equal(answers[0].mentions.length, 4)
    assert.deepEqual(results.slice(5).map(dt => dt.status), [429, 503])
    await assert.rejects(ask('/error offline'))
})

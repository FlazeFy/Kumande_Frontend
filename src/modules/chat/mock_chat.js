// Sample answers for building the page, used while is_mock in send_chat.js is true. They have the shape of the API.
// Besides the suggested questions, these words show the other cases : /table, /line, /mention, /html, and /error 401, 422, 429, 503, 500, or offline
const wait_time = 1200

const mentions = [
    { type: 'consume', id: 'Nasi-Goreng-Kampung', label: 'Nasi Goreng Kampung', sublabel: 'Yesterday, 19:10' },
    { type: 'consume', id: 'Ayam-Geprek-Sambal-Matah', label: 'Ayam Geprek Sambal Matah', sublabel: 'Yesterday, 12:30' },
    { type: 'consume', id: 'Es-Kopi-Susu', label: 'Es Kopi Susu', sublabel: 'Yesterday, 09:05' },
    { type: 'list', id: '3f0c7a52-0000-4000-8000-000000000001', label: 'Lunch near the office', sublabel: '6 meals' }
]
const api = (label, detail) => ({ type: 'api', label, detail })
const query = (label, detail) => ({ type: 'query', label, detail })
const chart = (label) => ({ type: 'chart', label, detail: '' })

const answers = [
    [/calories did i eat this week|\/line/i, {
        reply: 'You ate **11,240 Cal** this week, about **1,606 Cal** a day. Friday was the highest day with 2,130 Cal.', intent_label: 'Calories',
        charts: [{ type: 'line', title: 'Calories per day', labels: ['Dec 21', 'Dec 22', 'Dec 23', 'Dec 24', 'Dec 25', 'Dec 26', 'Dec 27'], series: [{ name: 'Calories', data: [1420, 1510, 1380, 1760, 2130, 1890, 1150] }], format: 'number', note: null }],
        routes: [api('Calories per day', 'GET /api/v1/consume/total/day/cal/month/12/year/2026'), chart('Calories per day')]
    }],
    [/yesterday|\/table|\/mention/i, {
        reply: [
            'Yesterday you had **3 meals**, 1,650 Cal in total.', '',
            '| Meal | Time | Calories | Price |', '| :-- | :-- | --: | --: |',
            '| [Es Kopi Susu](mention:consume/Es-Kopi-Susu) | 09:05 | 180 | Rp. 24,000 |',
            '| [Ayam Geprek Sambal Matah](mention:consume/Ayam-Geprek-Sambal-Matah) | 12:30 | 780 | Rp. 28,000 |',
            '| [Nasi Goreng Kampung](mention:consume/Nasi-Goreng-Kampung) | 19:10 | 690 | Rp. 32,000 |', '',
            'Two of them are in your list [Lunch near the office](mention:list/3f0c7a52-0000-4000-8000-000000000001). A record that was not found, like [Soto Betawi](mention:consume/Not-Yours), is only text.'
        ].join('\n'), intent_label: 'Meals', mentions, routes: [api('Meals in a period', 'GET /api/v1/consume/range?from=2026-12-25T17:00:00Z&to=2026-12-26T16:59:59Z')]
    }],
    [/ingredients do i eat/i, {
        reply: '**Chicken** is in most of your meals, 34 of the last 90.', intent_label: 'Stats',
        charts: [{ type: 'bar', title: 'Meals per main ingredient', labels: ['Chicken', 'Rice', 'Egg', 'Coffee', 'Beef', 'Tofu', 'Shrimp', 'Glutinous rice flour'], series: [{ name: 'Meals', data: [34, 28, 21, 19, 12, 9, 6, 3] }], format: 'number', note: 'Top 8 of 23' }],
        routes: [api('Meals per main ingredient', 'GET /api/v1/consume/total/bymain'), chart('Meals per main ingredient')]
    }],
    [/most calories/i, {
        reply: 'Your heaviest meal is [Ayam Geprek Sambal Matah](mention:consume/Ayam-Geprek-Sambal-Matah) with **780 Cal**, then [Nasi Goreng Kampung](mention:consume/Nasi-Goreng-Kampung) with 690 Cal.', intent_label: 'Meals', mentions,
        routes: [query('Meals with the most calories', 'consume: consume_name, calorie. Highest first, 5 rows')]
    }],
    [/spend on food this month/i, {
        reply: 'You spent **Rp. 1,235,000** on food this month, in 41 payments.', intent_label: 'Spending', routes: [api('Spending of a month', 'GET /api/v1/analytic/payment/month/12/year/2026')]
    }],
    [/budget/i, {
        reply: 'You have **Rp. 265,000** left of your December budget of Rp. 1,500,000.\n\n- You used 82% of it\n- There are 4 days left, so that is about Rp. 66,000 a day\n\nYou can change it on the [Budget page](/budget).', intent_label: 'Budget',
        routes: [api('Budgets with what is spent', 'POST /api/v1/budget/dashboard')]
    }],
    [/delivery, dine-in/i, {
        reply: 'Most of your money goes to **delivery**, Rp. 640,000 this month.', intent_label: 'Spending',
        charts: [{ type: 'pie', title: 'Spending per place this month', labels: ['Delivery', 'Dine-In', 'Take Away', 'Cooking'], series: [{ name: 'Total', data: ['640000', '310000', '165000', '120000'] }], format: 'currency', note: null }],
        routes: [query('Spending per place', 'payment + consume: sum of payment_price, by consume_from'), chart('Spending per place this month')]
    }],
    [/per month this year/i, {
        reply: 'October was your most expensive month, with **Rp. 1,710,000**. Your food at home stayed almost the same.', intent_label: 'Spending',
        charts: [{ type: 'bar', title: 'Spending per month', labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], series: [{ name: 'Eating out', data: [980000, 1040000, 1120000, 1430000, 1210000, 1115000] }, { name: 'Cooking', data: [260000, 240000, 250000, 280000, 230000, 120000] }], format: 'currency', note: 'The last 6 months' }],
        routes: [query('Spending per month', 'payment + consume: sum of payment_price, by month and consume_from'), chart('Spending per month')]
    }],
    [/\/html/i, {
        reply: 'This is only text: <img src=x onerror=alert(1)> and <b>not bold</b>.\n\n![a picture](https://example.com/x.png) [run](javascript:alert(1)) [other site](//example.com) [docs](https://example.com/docs)', intent_label: null
    }]
]

const errors = {
    401: { message: 'Unauthenticated.' },
    422: { status: 'error', result: { message: ['The message may not be longer than 2000 characters.'] } },
    429: { status: 'failed', message: 'Too many attempts' },
    503: { status: 'error', message: 'The AI limit is reached for now, try again in a minute' },
    500: { status: 'error', message: 'something wrong. please contact admin' }
}

export const answerMock = async (message, signal) => {
    await new Promise((resolve, reject) => {
        const timeout = setTimeout(resolve, wait_time)
        signal.addEventListener('abort', () => {
            clearTimeout(timeout)
            reject(new Error('Stopped'))
        })
    })

    const [, code] = message.match(/\/error (\w+)/i) ?? []
    if(code && !errors[code]) throw new Error('No connection')
    if(code) return { status: Number(code), body: errors[code] }

    const [, answer] = answers.find(([pattern]) => pattern.test(message)) ?? []
    return { status: 200, body: { status: 'success', message: 'answer created', data: {
        reply: "This is a sample, so I can only answer the suggested questions. With the real AI you can ask anything about your meals and spending.", intent_label: null, charts: [], mentions: [], routes: [], ...answer
    } } }
}

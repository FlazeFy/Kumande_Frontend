import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import defaultGuide from './default_guide.js'
import { matchGuide, normalizePath } from './match_guide.js'
import { button_size, clampPosition, getDefaultPosition, placeBubble } from './position.js'

const row = (path, match_type, role = 'default') => ({ path, match_type, role, intro: `${path} ${match_type} ${role}`, tips: [] })
const find = (rows, path, role = 'user') => matchGuide(rows, path, role)?.intro ?? null

test('normalize the path', () => {
    assert.equal(normalizePath('/dashboard/?tab=1#top'), '/dashboard')
    assert.equal(normalizePath('/dashboard#top'), '/dashboard')
    assert.equal(normalizePath('dashboard//'), '/dashboard')
    assert.equal(normalizePath('/'), '/')
    assert.equal(normalizePath('/?a=/b/'), '/')
    assert.equal(normalizePath(undefined), '/')
})

test('exact beats prefix', () => {
    const rows = [row('/consume', 'prefix'), row('/consume/new', 'exact')]
    assert.equal(find(rows, '/consume/new/'), '/consume/new exact default')
    assert.equal(find(rows, '/consume/fried-rice'), '/consume prefix default')
})

test('the longest prefix wins, in any order', () => {
    const rows = [row('/', 'prefix'), row('/document', 'prefix'), row('/document/payment', 'prefix')]
    for(const list of [rows, [...rows].reverse()]){
        assert.equal(find(list, '/document/payment/Dec_2026'), '/document/payment prefix default')
        assert.equal(find(list, '/document/consume/soto'), '/document prefix default')
        assert.equal(find(list, '/tag'), '/ prefix default')
    }
})

test('a prefix only matches the pages below it', () => {
    const rows = [row('/consume', 'prefix')]
    assert.equal(find(rows, '/consume'), null)
    assert.equal(find(rows, '/consume/'), null)
    assert.equal(find(rows, '/consumer/1'), null)
    assert.equal(find([row('/', 'prefix')], '/'), null)
})

test('the role row beats the default row', () => {
    const rows = [row('/', 'exact'), row('/', 'exact', 'user')]
    assert.equal(find(rows, '/', 'user'), '/ exact user')
    assert.equal(find(rows, '/', 'guest'), '/ exact default')
    // Not the role row of a shorter path
    assert.equal(find([row('/a', 'prefix', 'user'), row('/a/b', 'exact')], '/a/b', 'user'), '/a/b exact default')
})

test('no match stays hidden', () => {
    assert.equal(find([], '/dashboard'), null)
    assert.equal(find([row('/history', 'exact')], '/dashboard'), null)
    assert.equal(find([row('/history', 'exact', 'admin')], '/history', 'user'), null)
    // The page has its own row, only not for this role. The text of the pages around it would be wrong
    assert.equal(find([row('/a', 'prefix'), row('/a/b', 'exact', 'admin')], '/a/b', 'user'), null)
})

test('the button stays inside the window', () => {
    assert.deepEqual(clampPosition({ x: -50, y: 9999 }, { width: 390, height: 800 }), { x: 8, y: 800 - button_size - 8 })
    assert.deepEqual(getDefaultPosition({ width: 1000, height: 800 }), { x: 916, y: 716 })
    assert.deepEqual(getDefaultPosition({ width: 1000, height: 800 }, 20, true), { x: 20, y: 716 })
})

test('the bubble never leaves the window or covers the button', () => {
    for(const [width, height] of [[320, 568], [390, 844], [667, 375], [844, 390], [768, 1024], [1440, 900]]){
        for(let ix = 0; ix <= 10; ix++){
            for(let iy = 0; iy <= 10; iy++){
                const pos = clampPosition({ x: width * ix / 10, y: height * iy / 10 }, { width, height })
                const { style, side } = placeBubble(pos, { width, height })
                const label = `${width}x${height} at ${pos.x},${pos.y}`

                assert.ok(style.left >= 8 && style.left + style.width <= width - 8, `${label} is wider than the window`)
                assert.ok((style.top ?? style.bottom) >= 8 && (style.top ?? style.bottom) + style.maxHeight <= height - 8, `${label} is higher than the window`)
                assert.ok(style.maxHeight >= 120, `${label} has no room for the text`)

                const [top, bottom] = 'top' in style ? [style.top, style.top + style.maxHeight] : [height - style.bottom - style.maxHeight, height - style.bottom]
                const is_apart = bottom <= pos.y || top >= pos.y + button_size || style.left + style.width <= pos.x || style.left >= pos.x + button_size
                assert.ok(is_apart, `${label} covers the button from the ${side}`)
            }
        }
    }
})

test('the built-in guide follows the rules of the data', () => {
    const keys = defaultGuide.map(dt => [dt.platform, dt.path, dt.match_type, dt.role].join(' '))
    assert.equal(new Set(keys).size, keys.length)

    for(const { path, match_type, role, intro, tips } of defaultGuide){
        assert.equal(normalizePath(path), path)
        assert.ok(['exact', 'prefix'].includes(match_type), path)
        assert.ok(['default', 'guest', 'user'].includes(role), path)
        assert.ok(tips.length >= 2 && tips.length <= 6, path)
        for(const text of [intro, ...tips]) assert.equal(text.split('**').length % 2, 1, `Bold is not closed in ${path} : ${text}`)
    }
})

test('every page has a guide', () => {
    const pages = ['/', '/login', '/register', '/dashboard', '/history', '/add_consume', '/consume/soto', '/document/consume/soto', '/document/payment/Dec_2026', '/list', '/budget',
        '/schedule', '/stats', '/tag', '/maps', '/profile', '/medstory/mybody', '/medstory/allergic', '/medstory/reminder', '/medstory/haid', '/medstory/smartdoc', '/medstory/symptom', '/workout/overview', '/workout/log', '/workout/plan', '/setting', '/reference', '/chat']
    for(const path of pages) assert.ok(matchGuide(defaultGuide, path, 'user'), path)
    assert.equal(matchGuide(defaultGuide, '/404', 'user'), null)
})

test('the static file is up to date, run `npm run guide` if this fails', () => {
    const file = new URL('../../../static/assistant_guide.json', import.meta.url)
    assert.ok(existsSync(file))
    assert.deepEqual(JSON.parse(readFileSync(file, 'utf8')), defaultGuide)
})

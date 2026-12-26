import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createIndex, detectIngredients, findIngredient, normalizeName, searchIngredients } from './match_ingredient.js'

const rows = JSON.parse(readFileSync(new URL('../../design_token/variable/main_ingredient.json', import.meta.url), 'utf8'))
const index = createIndex(rows)
const detect = (name) => detectIngredients(index, name).map(dt => dt.name)
const search = (text) => searchIngredients(index, text).map(dt => dt.row.name)

test('the list follows the rules of the data', () => {
    const owners = {}
    for(const row of rows){
        assert.deepEqual(Object.keys(row), ['name', 'category', 'aliases', 'dishes', 'traits'], row.name)
        assert.ok(row.name.length <= 75 && row.category.length <= 36, row.name)
        for(const text of [row.name, ...row.aliases, ...row.dishes]) assert.ok(text === text.trim() && normalizeName(text), `${row.name} : "${text}"`)
        // One name belongs to one ingredient, otherwise the API can't know which one is meant
        for(const text of [row.name, ...row.aliases]){
            const key = normalizeName(text)
            assert.ok(!owners[key] || owners[key] === row.name, `"${text}" is in ${owners[key]} and ${row.name}`)
            owners[key] = row.name
        }
    }
})

test('find the same ingredient in any language and form', () => {
    for(const [text, name] of [['ayam', 'Chicken'], [' CHICKEN ', 'Chicken'], ['tomatoes', 'Tomato'], ['Noodles', 'Noodle'], ['cumi-cumi', 'Squid'], ['jalapeño', 'Jalapeno'], ["bird's eye chili", "Bird's eye chili"], ['Vegetable', 'Vegetable']]){
        assert.equal(findIngredient(index, text)?.name, name, text)
    }
    assert.equal(findIngredient(index, 'rendang'), null)
    assert.equal(findIngredient(index, 'something else'), null)
    assert.equal(findIngredient(index, ''), null)
    assert.equal(findIngredient(index, null), null)
})

test('search while typing', () => {
    for(const [text, name] of [['aya', 'Chicken'], ['chick', 'Chicken'], ['ayam', 'Chicken'], ['nasi', 'Rice'], ['ric', 'Rice'], ['kacang ij', 'Mung bean'], ['rendang', 'Beef'], ['kopi', 'Coffee'], ['egg', 'Egg'], ['tahu', 'Tofu']]){
        assert.equal(search(text)[0], name, `${text} : ${search(text)}`)
    }
    assert.ok(search('an').length <= 8)
    assert.deepEqual(search('a'), [])
    assert.deepEqual(search('  '), [])
    assert.deepEqual(search('zzzzzz'), [])
})

test('a typing mistake still finds it', () => {
    for(const [text, name] of [['chikcen', 'Chicken'], ['brocoly', 'Broccoli'], ['kangkng', 'Water spinach']]) assert.ok(search(text).includes(name), `${text} : ${search(text)}`)
})

test('guess from the name of the consume', () => {
    const cases = {
        'Nasi Goreng Ayam': ['Rice', 'Chicken'], 'Bubur Ayam': ['Rice', 'Chicken'], 'Mie Ayam Bakso': ['Noodle', 'Chicken', 'Beef', 'Meatball'], 'Soto Betawi': ['Beef'],
        'Es Kopi Susu Gula Aren': ['Coffee', 'Milk', 'Palm sugar'], 'Matcha Latte': ['Matcha'], 'Susu Kedelai': ['Soy milk'], 'Es Teh Manis': ['Tea'], 'Pisang Goreng': ['Banana'],
        'Telur Mata Sapi': ['Egg'], 'Bubur Kacang Hijau': ['Mung bean'], 'Kangkung Belacan': ['Water spinach', 'Shrimp paste'], 'Sate Kambing': ['Goat'],
        'Chicken Burger': ['Bread', 'Chicken'], 'Tahu Telur': ['Egg', 'Tofu'], 'Ayam Geprek Tanpa Nasi': ['Chicken'], 'Jus Alpukat': ['Avocado'], 'Ikan Bakar': ['Fish'],
        'Kentang Goreng': ['Potato'], 'Indomie Goreng Telur': ['Instant noodle', 'Egg'], 'Nasi Padang + Rendang': ['Rice', 'Beef'], 'Pecel Lele': ['Catfish'], 'Air Kelapa Muda': ['Coconut water'],
        'Gado-Gado': ['Peanut', 'Vegetable'], 'Martabak Manis': ['Wheat flour'], 'Teh Tarik': ['Tea']
    }
    for(const [name, expected] of Object.entries(cases)) assert.deepEqual(detect(name).sort(), [...expected].sort(), name)
    assert.equal(detect('Nasi Goreng Ayam')[0], 'Rice')
    assert.deepEqual(detect('Menu spesial'), [])
    assert.deepEqual(detect(''), [])
    assert.deepEqual(detect(undefined), [])
    // Only whole words
    assert.deepEqual(detect('Bayaman'), [])
})

test('a long name shows at most five', () => {
    assert.equal(detect('Nasi ayam telur tahu tempe kangkung udang').length, 5)
})

test('fast enough for every key press', () => {
    const start = performance.now()
    for(let i = 0; i < 100; i++) search('chikcenn')
    assert.ok((performance.now() - start) / 100 < 16)
})

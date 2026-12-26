import test from 'node:test'
import assert from 'node:assert/strict'
import { getRegisterErrors, getTimezone, readRegisterErrors, register_fields } from './register.js'

const form = { fullname: 'Rina Putri', username: 'rina.p', email: 'rina@example.com', password: 'nasi goreng', gender: 'female' }
const errors = (data) => Object.keys(getRegisterErrors({ ...form, ...data }))

test('a complete form has no errors', () => {
    assert.deepEqual(errors({}), [])
    assert.deepEqual(errors({ fullname: ' Al ', username: ' a_ ', email: ' a@b.co ', password: '12345678' }), [])
    assert.deepEqual(errors({ fullname: '', username: '', email: '', password: '', gender: '' }), register_fields)
})

test('every field has its own limits', () => {
    for(const username of ['a', 'rina putri', 'rina@example.com', 'riña', 'x'.repeat(37)]) assert.deepEqual(errors({ username }), ['username'], username)
    for(const email of ['rina', 'rina@', 'rina@example', 'ri na@example.com', `${'x'.repeat(70)}@example.com`]) assert.deepEqual(errors({ email }), ['email'], email)
    for(const password of ['1234567', 'x'.repeat(51), 'RINA@example.com']) assert.deepEqual(errors({ password }), ['password'], password)
    assert.deepEqual(errors({ username: 'rina.putri', password: 'Rina.Putri' }), ['password'])
    assert.deepEqual(errors({ fullname: 'x'.repeat(51), gender: 'other' }), ['fullname', 'gender'])
})

test('the timezone is what the API expects', () => {
    assert.deepEqual([-420, 0, 300, -330, 210, -840].map(getTimezone), ['+07:00', '+00:00', '-05:00', '+05:30', '-03:30', '+14:00'])
    assert.match(getTimezone(), /^[+-](0\d|1[0-4]):[0-5]\d$/)
})

test('an error of the API goes to its field', () => {
    assert.deepEqual(readRegisterErrors({ status: 409, data: { result: { username: ['Taken.'] } } }), { fields: { username: 'Taken.' }, general: null })
    assert.deepEqual(readRegisterErrors({ status: 422, data: { result: { email: ['A.', 'B.'], gender: 'C.' } } }).fields, { email: 'A. B.', gender: 'C.' })
    // An older API doesn't say which one is taken, and a field without an input needs a text too
    assert.match(readRegisterErrors({ status: 409, data: { message: 'email or username is already exist' } }).general, /already has an account/)
    assert.match(readRegisterErrors({ status: 422, data: { result: { timezone: ['x'] } } }).general, /isn't created/)
    assert.match(readRegisterErrors({ status: 500, data: { result: { email: 'SQL' } } }).general, /isn't created/)
    assert.match(readRegisterErrors({ status: 429 }).general, /Wait/)
    assert.match(readRegisterErrors(undefined).general, /connection/)
})

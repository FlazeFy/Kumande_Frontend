// The form of a new account. The API checks the same rules again, so change them in both
const max_name = 50
const max_username = 36
const max_email = 75
const min_password = 8
// Sign in doesn't accept a longer one
const max_password = 50

export const register_limits = { fullname: max_name, username: max_username, email: max_email, password: max_password }
export const register_fields = ['fullname', 'username', 'email', 'password', 'gender']

// { username: 'What to fix' }, empty when everything is fine
export const getRegisterErrors = (form) => {
    const errors = {}
    const fullname = form.fullname.trim()
    const username = form.username.trim()
    const email = form.email.trim()

    if(fullname.length < 2) errors.fullname = fullname === '' ? 'Fill in your name' : 'Use at least 2 letters'
    else if(fullname.length > max_name) errors.fullname = `Use at most ${max_name} letters`

    // Without the @, so nobody can take the email of someone else as a username. Both can be used to sign in
    if(username.length < 2) errors.username = username === '' ? 'Pick a username' : 'Use at least 2 characters'
    else if(username.length > max_username) errors.username = `Use at most ${max_username} characters`
    else if(!/^[a-z0-9._-]+$/i.test(username)) errors.username = 'Use only letters, numbers, dots, - and _'

    if(email === '') errors.email = 'Fill in your email'
    else if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Use an email like name@example.com'
    else if(email.length > max_email) errors.email = `Use an email of at most ${max_email} characters`

    if(form.password.length < min_password) errors.password = form.password === '' ? 'Pick a password' : `Use at least ${min_password} characters`
    else if(form.password.length > max_password) errors.password = `Use at most ${max_password} characters`
    else if([username, email].some(val => val !== '' && val.toLowerCase() === form.password.toLowerCase())) errors.password = "Don't use your username or email as the password"

    if(!['female', 'male'].includes(form.gender)) errors.gender = 'Pick one'

    return errors
}

// "+07:00", the reminders use it to come at the right time. offset is the one of Date, which counts the other way around
export const getTimezone = (offset = new Date().getTimezoneOffset()) => {
    const total = Math.abs(offset)
    return `${offset > 0 ? '-' : '+'}${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

/**
 * What went wrong at the API, for each field or for the whole form
 *
 * @param {Object} response - The response of Axios, undefined when there was no answer
 * @returns {Object} fields { username: 'text' } and general, a text or null
 */
export const readRegisterErrors = (response) => {
    if(!response) return { fields: {}, general: "We couldn't reach Kumande. Check your connection, then try again." }
    if(response.status === 429) return { fields: {}, general: 'You tried this a lot of times. Wait a while, then try again.' }

    const result = [409, 422].includes(response.status) && response.data?.result && typeof response.data.result === 'object' ? response.data.result : {}
    const fields = Object.fromEntries(register_fields.filter(key => result[key]).map(key => [key, [].concat(result[key]).join(' ')]))
    if(Object.keys(fields).length > 0) return { fields, general: null }

    return { fields: {}, general: response.status === 409 ? 'This username or email already has an account. Try another one, or sign in.' : "Something went wrong, and your account isn't created. Try again in a moment." }
}

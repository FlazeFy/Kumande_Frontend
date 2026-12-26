"use client"
import React, { useEffect, useRef, useState } from 'react'
import Axios from 'axios'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight, faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'

// Modules
import { saveLogin } from '../../../modules/helpers/auth'
import { getRegisterErrors, getTimezone, readRegisterErrors, register_fields, register_limits } from '../../../modules/helpers/register'

const inputs = [
    { key: 'fullname', label: 'Full name', type: 'text', placeholder: 'Rina Putri', autoComplete: 'name' },
    { key: 'username', label: 'Username', type: 'text', placeholder: 'rina.putri', autoComplete: 'username', autoCapitalize: 'none', spellCheck: false },
    { key: 'email', label: 'Email', type: 'email', placeholder: 'rina@example.com', autoComplete: 'email' },
    { key: 'password', label: 'Password', type: 'password', placeholder: 'At least 8 characters', autoComplete: 'new-password' }
]
const genders = [{ key: 'female', name: 'Female' }, { key: 'male', name: 'Male' }]

export default function PostRegister({form, onchange}) {
    const [errors, setErrors] = useState({})
    const [general, setGeneral] = useState(null)
    const [isDone, setIsDone] = useState(false)
    const [isSending, setIsSending] = useState(false)
    const [isShown, setIsShown] = useState(false)
    const [totalFailed, setTotalFailed] = useState(0)
    const formRef = useRef(null)

    // The first field to fix gets the focus, so it is also in view
    useEffect(() => {
        const first = register_fields.find(key => errors[key])
        if(first) formRef.current?.querySelector(`[name="${first}"]`)?.focus()
        // Only after a try, and not when an error goes away while typing
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [totalFailed])

    const showErrors = (fields) => {
        setErrors(fields)
        setTotalFailed(total => total + 1)
    }

    const handleChange = (key, value) => {
        onchange({ ...form, [key]: value })
        setErrors(({ [key]: _, ...others }) => others)
    }

    // Services
    const handleSubmit = async (e) => {
        e.preventDefault()
        if(isSending) return

        setGeneral(null)
        const found = getRegisterErrors(form)
        if(Object.keys(found).length > 0) return showErrors(found)

        setErrors({})
        setIsSending(true)
        try {
            const response = await Axios.post(`${process.env.GATSBY_API_URL}/api/v1/user/create`, {
                fullname: form.fullname.trim(),
                username: form.username.trim(),
                email: form.email.trim(),
                password: form.password,
                gender: form.gender,
                timezone: getTimezone()
            }, { headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' } })

            // The account is there, also when the API doesn't sign in by itself
            if(response.data?.token && response.data?.result) return saveLogin(response.data)
            setIsDone(true)
        } catch (error) {
            const read = readRegisterErrors(error.response)
            showErrors(read.fields)
            setGeneral(read.general)
        }
        setIsSending(false)
    }

    if(isDone) return (
        <div className='login-box' role='status'>
            <h1>You're in</h1>
            <p>Your account is ready. Sign in with your username or email to open it.</p>
            <a className='btn btn-primary w-100' href='/login'>Sign in <FontAwesomeIcon icon={faArrowRight}/></a>
        </div>
    )

    const getError = (key) => errors[key] && <p className='field-error' id={`${key}-error`}>{errors[key]}</p>

    return (
        <div className='login-box'>
            <h1>Create your account</h1>
            <p>Five fields, and then you can add your first meal.</p>
            <form ref={formRef} onSubmit={handleSubmit} noValidate>
                <div className='register-fields'>
                    {
                        inputs.map(({ key, label, type, ...props }) => (
                            <div key={key}>
                                <label htmlFor={`${key}-input`}>{label}</label>
                                <div className='field-box'>
                                    <input {...props} type={key === 'password' && isShown ? 'text' : type} className='form-control' id={`${key}-input`} name={key} value={form[key]} maxLength={register_limits[key]}
                                        aria-required='true' aria-invalid={Boolean(errors[key])} aria-describedby={errors[key] ? `${key}-error` : undefined} onChange={(e) => handleChange(key, e.target.value)}/>
                                    {
                                        key === 'password' && 
                                            <button type='button' className='field-toggle' aria-label={isShown ? 'Hide password' : 'Show password'} onClick={() => setIsShown(!isShown)}>
                                                <FontAwesomeIcon icon={isShown ? faEyeSlash : faEye} fixedWidth/>
                                            </button>
                                    }
                                </div>
                                {getError(key)}
                            </div>
                        ))
                    }
                    <fieldset aria-describedby={errors.gender ? 'gender-help gender-error' : 'gender-help'}>
                        <legend>Gender</legend>
                        <div className='choice-pills'>
                            {
                                genders.map(({ key, name }) => (
                                    <label key={key}>
                                        <input type='radio' name='gender' value={key} checked={form.gender === key} onChange={() => handleChange('gender', key)}/>
                                        <span>{name}</span>
                                    </label>
                                ))
                            }
                        </div>
                        {getError('gender')}
                        <p className='card-caption' id='gender-help'>Some body numbers, like uric acid, have other limits for women and men.</p>
                    </fieldset>
                </div>
                {general && <p className='haid-error' role='alert'>{general}</p>}
                <button type='submit' className='btn btn-primary w-100' disabled={isSending}>{isSending ? 'Creating your account...' : 'Create account'}</button>
            </form>
            <p className='login-switch'>Already have an account? <a href='/login'>Sign in</a></p>
        </div>
    )
}

"use client"
import React, { useRef, useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPaperPlane, faPlus } from '@fortawesome/free-solid-svg-icons'
import { getLocal } from '../../../../modules/storages/local'
import { getTestData, input_metrics, metric_groups } from '../../../../modules/body/metric'
import { getToday } from '../../../../modules/helpers/haid'
import ComponentModal from '../../../../molecules/modal'

export const body_test_modal = 'addBodyTestModal'

export default function PostBodyInfo({onchange}) {
    //Initial variable
    const token = getLocal("token_key")
    const formRef = useRef(null)
    const [form, setForm] = useState({ test_date: getToday() })
    const [errors, setErrors] = useState({})
    const [message, setMessage] = useState(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const setField = (key, name, val) => {
        setForm(prev => ({ ...prev, [name]: val }))
        setErrors(prev => ({ ...prev, [key]: undefined }))
        setMessage(null)
    }

    // Services
    const handleSubmit = async (e) => {
        e.preventDefault()
        const test = getTestData(form)
        setErrors(test.errors)

        if(test.is_empty){
            setMessage('Fill in at least one number')
            return
        }
        const first_error = Object.keys(test.errors)[0]
        if(first_error){
            formRef.current.querySelector(`[data-metric="${first_error}"]`)?.focus()
            return
        }

        setIsSubmitting(true)
        try {
            await Axios.post(`${process.env.GATSBY_API_URL}/api/v1/user/body_info/create`, test.data, {
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${token}`
                }
            })
            formRef.current.closest('.modal').querySelector('.btn_close_modal').click()
            setForm({ test_date: getToday() })
            onchange()
            Swal.fire({ icon: 'success', title: 'Success!', text: 'Body data saved' })
        } catch (error) {
            // Validation errors come as { field: [message] }
            const result = error.response?.data?.result
            const detail = result && typeof result === 'object' ? Object.values(result).flat()[0] : error.response?.data?.message
            setMessage(detail ?? 'Something went wrong. Your test is not saved')
        } finally {
            setIsSubmitting(false)
        }
    }

    const getInput = (key, name, label) => (
        <div className='form-floating'>
            <input type='text' inputMode='decimal' autoComplete='off' className={errors[key] ? 'form-control is-invalid' : 'form-control'} id={`body-${name}-input`} placeholder={label} data-metric={key}
                aria-invalid={Boolean(errors[key])} aria-describedby={`body-${key}-help`} value={form[name] ?? ''} onChange={(e) => setField(key, name, e.target.value)}/>
            <label htmlFor={`body-${name}-input`}>{label}</label>
        </div>
    )

    return (
        <ComponentModal id={body_test_modal} title='Add New Test' size='modal-lg' button_class='btn btn-primary' button_icon={<FontAwesomeIcon icon={faPlus}/>} body={
            <form className='body-test-form' ref={formRef} onSubmit={handleSubmit} noValidate>
                <p className='past-caption mb-0'>Everything is optional. Fill in only what you measured, and the rest keeps its latest number.</p>
                <div className='body-test-date'>
                    <div className='form-floating'>
                        <input type='date' className={errors.test_date ? 'form-control is-invalid' : 'form-control'} id='body-test-date-input' data-metric='test_date' max={getToday()} aria-invalid={Boolean(errors.test_date)}
                            aria-describedby='body-test_date-help' value={form.test_date} onChange={(e) => setField('test_date', 'test_date', e.target.value)}/>
                        <label htmlFor='body-test-date-input'>Test date</label>
                    </div>
                    <p className={errors.test_date ? 'form-text text-danger' : 'form-text'} id='body-test_date-help'>{errors.test_date ?? 'The day of the test, not the day you got the result'}</p>
                </div>
                {
                    metric_groups.map(group => (
                        <fieldset key={group}>
                            <legend>{group}</legend>
                            {
                                input_metrics.filter(dt => dt.group === group).map(({ key, name, hint, unit }) => (
                                    <div key={key}>
                                        {
                                            key === 'blood_pressure' ?
                                                <div className='body-test-pressure'>
                                                    {getInput(key, 'systolic', 'Systolic')}
                                                    {getInput(key, 'diastolic', 'Diastolic')}
                                                </div>
                                            :
                                                getInput(key, key, name)
                                        }
                                        <p className={errors[key] ? 'form-text text-danger' : 'form-text'} id={`body-${key}-help`}>{errors[key] ?? [hint, unit].filter(Boolean).join(', ')}</p>
                                    </div>
                                ))
                            }
                        </fieldset>
                    ))
                }
                {message && <p className='text-danger mb-0' role='alert'>{message}</p>}
                <button type='submit' className='btn btn-success' disabled={isSubmitting}><FontAwesomeIcon icon={faPaperPlane}/> {isSubmitting ? 'Saving...' : 'Save Test'}</button>
            </form>
        }/>
    )
}

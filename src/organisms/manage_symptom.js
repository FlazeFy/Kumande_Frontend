"use client"
import React, { useRef, useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { getLocal } from '../modules/storages/local'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFloppyDisk, faTrash } from '@fortawesome/free-solid-svg-icons'
import { parseUTCDatetime } from '../modules/helpers/date'
import { severities } from '../modules/smartdoc/symptom_pattern'
import symptomTokens from '../design_token/variable/symptom.json'
import ComponentModal from '../molecules/modal'

// For every button that opens the form
export const symptom_modal = { 'data-bs-toggle': 'modal', 'data-bs-target': '#manageSymptom' }

const groups = [...new Set(symptomTokens.map(dt => dt.group))]
export const urgent_text = 'Swelling of the face or trouble breathing can be a serious allergic reaction. If you have it now, get emergency help right away.'

// 2026-12-26T14:30 in the local time, for the datetime field
const toInput = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

const ManageSymptom = ({item, gender, onchange}) => {
    //Initial variable
    const [form, setForm] = useState({
        symptom: item?.symptom ?? '',
        severity: item?.severity ?? 1,
        started_at: toInput(item ? parseUTCDatetime(item.started_at) : new Date()),
        note: item?.note ?? ''
    })
    const [error, setError] = useState(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const closeRef = useRef(null)
    const url = `${process.env.GATSBY_API_URL}/api/v1/symptom`
    const headers = {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getLocal('token_key')}`
    }
    const is_urgent = symptomTokens.find(dt => dt.key === form.symptom)?.is_urgent
    // Hidden for a male user, but an old record keeps its own choice
    const options = symptomTokens.filter(dt => dt.key !== 'cramps' || gender !== 'male' || item?.symptom === 'cramps')

    const setField = (key, val) => {
        setError(null)
        setForm(prev => ({ ...prev, [key]: val }))
    }

    // Services
    const send = async (request, message) => {
        setIsSubmitting(true)
        try {
            await request()
            closeRef.current?.click()
            await onchange()
            Swal.fire(is_urgent && message ? { icon: 'warning', title: 'Saved. Are you okay?', text: urgent_text } : { icon: 'success', title: 'Success!', text: message ?? 'Symptom deleted' })
        } catch (error) {
            const result = error.response?.data?.result
            const detail = result && typeof result === 'object' ? Object.values(result).flat()[0] : error.response?.data?.message
            setError(detail ?? 'Something went wrong. Your changes are not saved')
            setIsSubmitting(false)
        }
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        const time = new Date(form.started_at)
        if(!form.symptom) return setError('Pick what you felt')
        if(Number.isNaN(time.getTime())) return setError('Pick when it started')
        if(time > new Date()) return setError("The time can't be in the future")

        const data = { symptom: form.symptom, severity: form.severity, started_at: time.toISOString(), note: form.note.trim() || null }
        send(() => item ? Axios.put(`${url}/update/data/${item.id}`, data, { headers }) : Axios.post(`${url}/create`, data, { headers }), item ? 'Symptom updated' : 'Symptom saved')
    }

    const handleDelete = async () => {
        const answer = await Swal.fire({
            icon: 'warning',
            title: 'Delete this symptom?',
            text: 'The patterns will be counted without it',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it'
        })
        if(answer.isConfirmed) send(() => Axios.delete(`${url}/delete/${item.id}`, { headers }))
    }

    return (
        <form className='haid-form' onSubmit={handleSubmit} noValidate>
            <button type='button' className='d-none' ref={closeRef} data-bs-dismiss='modal' aria-label='Close form'></button>
            {
                groups.map(group => (
                    <fieldset className='type-picker is-2' key={group}>
                        <legend>{group}</legend>
                        {
                            options.filter(dt => dt.group === group).map(({ key, name }) => (
                                <label key={key}>
                                    <input type='radio' className='visually-hidden' name='symptom' value={key} checked={form.symptom === key} onChange={() => setField('symptom', key)}/>
                                    <span>{name}</span>
                                </label>
                            ))
                        }
                    </fieldset>
                ))
            }
            {is_urgent && <p className='haid-error' role='alert'>{urgent_text}</p>}
            <fieldset className='type-picker'>
                <legend>How bad is it?</legend>
                {
                    severities.map(({ key, name }) => (
                        <label key={key}>
                            <input type='radio' className='visually-hidden' name='severity' value={key} checked={form.severity === key} onChange={() => setField('severity', key)}/>
                            <span>{name}</span>
                        </label>
                    ))
                }
            </fieldset>
            <div>
                <div className='form-floating'>
                    <input type='datetime-local' className='form-control' id='symptom-time-input' max={toInput(new Date())} aria-describedby='symptom-time-help' value={form.started_at} onChange={(e) => setField('started_at', e.target.value)}/>
                    <label htmlFor='symptom-time-input'>When did it start?</label>
                </div>
                <p className='form-text' id='symptom-time-help'>The right time matters. It is compared with the meals before it.</p>
            </div>
            <div className='form-floating'>
                <textarea className='form-control' id='symptom-note-input' placeholder='Note' maxLength={255} style={{minHeight:'90px'}} value={form.note} onChange={(e) => setField('note', e.target.value)}></textarea>
                <label htmlFor='symptom-note-input'>Note, like stress or little sleep</label>
            </div>
            {error && <p className='haid-error' role='alert'>{error}</p>}
            <button type='submit' className='btn btn-primary w-100' disabled={isSubmitting}><FontAwesomeIcon icon={faFloppyDisk}/> {isSubmitting ? 'Saving...' : 'Save'}</button>
            {item && <button type='button' className='btn btn-light w-100' disabled={isSubmitting} onClick={handleDelete}><FontAwesomeIcon icon={faTrash}/> Delete this symptom</button>}
        </form>
    )
}

// The record in the form, key resets the form every time it is opened
export const useSymptomForm = () => {
    const [selected, setSelected] = useState({ key: 0, item: null })
    const openForm = (item) => setSelected(prev => ({ key: prev.key + 1, item: item ?? null }))

    return { selected, openForm }
}

/**
 * The form of a symptom, for SmartDoc and the Symptoms page
 *
 * @param {Object} props.selected - From useSymptomForm. Without an item it is a new symptom
 * @param {string} props.gender - Haid cramps are not shown for a male user
 * @param {Function} props.onchange - Loads the symptoms again
 */
export default function ComponentSymptomModal({selected, gender, onchange}) {
    // Only the form is reset, bootstrap needs the modal itself to stay
    return (
        <ComponentModal id='manageSymptom' title={selected.item ? 'Edit symptom' : 'Log a symptom'} button_template={<></>} body={
            <ManageSymptom key={selected.key} item={selected.item} gender={gender} onchange={onchange}/>
        }/>
    )
}

"use client"
import React, { useRef, useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { getLocal } from '../../../../modules/storages/local'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFloppyDisk, faMinus, faPlus, faTrash } from '@fortawesome/free-solid-svg-icons'
import { getDayText, getHaidError, getHaidSummary, getToday } from '../../../../modules/helpers/haid'
import haidPhaseTokens from '../../../../design_token/variable/haid_phase'
import ComponentPhaseBar from '../../../../molecules/phase_bar'

// Same limits as the API
const manual_phases = [
    { name: 'follicular', min: 0, max: 45 },
    { name: 'ovulation', min: 1, max: 7 },
    { name: 'luteal', min: 1, max: 30 }
]
const draft_id = 'draft'

export default function ManageHaid({item, items, onchange}) {
    //Initial variable
    const [form, setForm] = useState({
        id: item?.id ?? draft_id,
        start_date: item?.start_date?.slice(0, 10) ?? '',
        end_date: item?.end_date?.slice(0, 10) ?? '',
        note: item?.note ?? '',
        phase_config: item?.phase_config ?? null
    })
    const [error, setError] = useState(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const closeRef = useRef(null)
    const is_edit = Boolean(item?.id)
    const url = `${process.env.GATSBY_API_URL}/api/v1/haid`
    const headers = {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getLocal('token_key')}`
    }

    // The result of the form before it is saved
    const form_error = getHaidError(form, items)
    const preview = form_error ? null : getHaidSummary([...items.filter(dt => dt.id !== form.id), { ...form, end_date: form.end_date || null }]).cycles.find(dt => dt.item.id === form.id)

    const setField = (key, val) => {
        setError(null)
        setForm(prev => ({ ...prev, [key]: val }))
    }

    const setManual = () => {
        if(form.phase_config || !preview) return
        const config = {}
        manual_phases.forEach(({ name, min, max }) => {
            config[name] = Math.min(max, Math.max(min, preview.phases.find(dt => dt.name === name).total))
        })
        setField('phase_config', config)
    }

    // Services
    const send = async (request, message) => {
        setIsSubmitting(true)
        try {
            await request()
            closeRef.current?.click()
            await onchange()
            Swal.fire({ icon: 'success', title: 'Success!', text: message })
        } catch (error) {
            const result = error.response?.data?.result
            const detail = result && typeof result === 'object' ? Object.values(result).flat()[0] : error.response?.data?.message
            setError(detail ?? 'Something went wrong. Your changes are not saved')
            setIsSubmitting(false)
        }
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        if(form_error){
            setError(form_error)
            return
        }
        const data = {
            start_date: form.start_date,
            end_date: form.end_date || null,
            note: form.note.trim() || null,
            phase_config: form.phase_config
        }

        send(() => is_edit ? Axios.put(`${url}/update/data/${item.id}`, data, { headers }) : Axios.post(`${url}/create`, data, { headers }), 
            is_edit ? 'Haid updated' : 'Haid saved, your phases are adjusted')
    }

    const handleDelete = async () => {
        const answer = await Swal.fire({
            icon: 'warning',
            title: 'Delete this haid?',
            text: 'Your averages and phases will be adjusted without it',
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it'
        })
        if(answer.isConfirmed) send(() => Axios.delete(`${url}/delete/${item.id}`, { headers }), 'Haid deleted')
    }

    return (
        <form className='haid-form' onSubmit={handleSubmit} noValidate>
            <button type='button' className='d-none' ref={closeRef} data-bs-dismiss='modal' aria-label='Close form'></button>
            <div className='form-row'>
                <div className='form-floating'>
                    <input type='date' className='form-control' id='haid-start-input' max={getToday()} value={form.start_date} onChange={(e) => setField('start_date', e.target.value)}/>
                    <label htmlFor='haid-start-input'>First day</label>
                </div>
                <div className='form-floating'>
                    <input type='date' className='form-control' id='haid-end-input' min={form.start_date} max={getToday()} value={form.end_date} onChange={(e) => setField('end_date', e.target.value)}/>
                    <label htmlFor='haid-end-input'>Last day</label>
                </div>
            </div>
            <p className='card-caption'>Still going? Leave the last day empty and add it later.</p>
            <fieldset className='type-picker is-2'>
                <legend>Phases</legend>
                <label>
                    <input type='radio' className='visually-hidden' name='haid-phase-mode' checked={!form.phase_config} onChange={() => setField('phase_config', null)}/>
                    <span>Automatic</span>
                </label>
                <label>
                    <input type='radio' className='visually-hidden' name='haid-phase-mode' checked={Boolean(form.phase_config)} disabled={!preview} onChange={setManual}/>
                    <span>Set myself</span>
                </label>
            </fieldset>
            {
                preview && 
                    <>
                        <ComponentPhaseBar phases={preview.phases} is_with_label={true}/>
                        <div className='phase-steps'>
                            <div>
                                <span className='phase-name is-haid'><i></i>{haidPhaseTokens.haid.name}</span>
                                <span>{getDayText(preview.period)}, {form.end_date ? 'from the dates' : 'your average'}</span>
                            </div>
                            {
                                manual_phases.map(({ name, min, max }) => {
                                    const total = preview.phases.find(dt => dt.name === name).total
                                    // The next haid is known, so the last phase fills the days before it
                                    const is_rest = name === 'luteal' && preview.is_fixed
                                    const setTotal = (val) => setField('phase_config', { ...form.phase_config, [name]: val })
                                    const label = haidPhaseTokens[name].name

                                    return (
                                        <div key={name}>
                                            <span className={`phase-name is-${name}`}><i></i>{label}</span>
                                            {
                                                form.phase_config && !is_rest ?
                                                    <span className='stepper'>
                                                        <button type='button' aria-label={`Less ${label} days`} disabled={form.phase_config[name] <= min} onClick={() => setTotal(form.phase_config[name] - 1)}><FontAwesomeIcon icon={faMinus}/></button>
                                                        <b aria-live='polite'>{getDayText(form.phase_config[name])}</b>
                                                        <button type='button' aria-label={`More ${label} days`} disabled={form.phase_config[name] >= max || (preview.is_fixed && preview.phases[3].total <= 1)} onClick={() => setTotal(form.phase_config[name] + 1)}><FontAwesomeIcon icon={faPlus}/></button>
                                                    </span>
                                                :
                                                    <span>{getDayText(total)}{form.phase_config && is_rest ? ', until your next haid' : ''}</span>
                                            }
                                        </div>
                                    )
                                })
                            }
                        </div>
                        <p className='card-caption'>
                            {preview.is_fixed ? `This cycle was ${getDayText(preview.length)}.` : `Next haid around ${new Date((preview.end + 1) * 86400000).toLocaleDateString('en-US', { day: 'numeric', month: 'long', timeZone: 'UTC' })}.`}
                            {form.phase_config ? ' This only changes this cycle.' : ''}
                        </p>
                    </>
            }
            <div className='form-floating'>
                <textarea className='form-control' id='haid-note-input' placeholder='Note' maxLength={255} style={{minHeight:'90px'}} value={form.note} onChange={(e) => setField('note', e.target.value)}></textarea>
                <label htmlFor='haid-note-input'>Note, like pain or mood</label>
            </div>
            {(error || (form.start_date && form_error)) && <p className='haid-error' role='alert'>{error ?? form_error}</p>}
            <button type='submit' className='btn btn-primary w-100' disabled={isSubmitting}><FontAwesomeIcon icon={faFloppyDisk}/> {isSubmitting ? 'Saving...' : 'Save'}</button>
            {is_edit && <button type='button' className='btn btn-light w-100' disabled={isSubmitting} onClick={handleDelete}><FontAwesomeIcon icon={faTrash}/> Delete this haid</button>}
        </form>
    )
}

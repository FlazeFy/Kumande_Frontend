"use client"
import React, { useRef, useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { getLocal } from '../modules/storages/local'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFloppyDisk, faTrash } from '@fortawesome/free-solid-svg-icons'
import { parseUTCDatetime } from '../modules/helpers/date'
import { efforts, getWorkoutTotal } from '../modules/workout/calorie'
import { getPlanData, getPlanError, getWorkoutData, getWorkoutError, max_name, newExercise, readForm, readNumber } from '../modules/workout/form'
import { day_names } from '../modules/workout/week'
import exerciseTokens from '../design_token/variable/exercise.json'
import ComponentModal from '../molecules/modal'
import ComponentWorkoutExercises from './workout_exercises'

// For every button that opens a form
export const workout_modal = { 'data-bs-toggle': 'modal', 'data-bs-target': '#manageWorkout' }
export const plan_modal = { 'data-bs-toggle': 'modal', 'data-bs-target': '#managePlan' }

const full_days = { Sun: 'Sunday', Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' }

// 2026-12-26T14:30 in the local time, for the datetime field
const toInput = (date) => new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16)

const getRows = (items) => items?.length > 0 ? items.map(dt => newExercise(exerciseTokens, dt)) : [newExercise(exerciseTokens)]

// Saves or deletes, and shows what went wrong in the form itself
const useSend = (onchange) => {
    const [error, setError] = useState(null)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const closeRef = useRef(null)
    const headers = {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${getLocal('token_key')}`
    }

    // Services
    const send = async (method, path, data, message) => {
        setIsSubmitting(true)
        try {
            await Axios({ method, url: `${process.env.GATSBY_API_URL}/api/v1/workout${path}`, data, headers })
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

    return { error, setError, isSubmitting, closeRef, send }
}

const askDelete = (title, text) => Swal.fire({ icon: 'warning', title, text, showCancelButton: true, confirmButtonText: 'Yes, delete it' }).then(answer => answer.isConfirmed)

const FormEnd = ({error, isSubmitting, ondelete, delete_text}) => (
    <>
        {error && <p className='haid-error' role='alert'>{error}</p>}
        <button type='submit' className='btn btn-primary w-100' disabled={isSubmitting}><FontAwesomeIcon icon={faFloppyDisk}/> {isSubmitting ? 'Saving...' : 'Save'}</button>
        {ondelete && <button type='button' className='btn btn-light w-100' disabled={isSubmitting} onClick={ondelete}><FontAwesomeIcon icon={faTrash}/> {delete_text}</button>}
    </>
)

// item : a saved workout. start : what a new one begins with, like the exercises of a plan
const ManageWorkout = ({item, start, weight, onchange}) => {
    //Initial variable
    const data = item ?? start
    const [form, setForm] = useState(() => ({
        workout_name: data?.workout_name ?? '',
        workout_at: toInput(data?.workout_at ? parseUTCDatetime(data.workout_at) : new Date()),
        duration: data?.duration ? String(Number(data.duration)) : '',
        effort: Number(data?.effort) || 2,
        note: data?.note ?? '',
        workout_plan_id: data?.workout_plan_id ?? null,
        exercises: getRows(data?.workout_exercise)
    }))
    const { error, setError, isSubmitting, closeRef, send } = useSend(onchange)
    const total = getWorkoutTotal({ items: readForm(exerciseTokens, form.exercises), duration: readNumber(form.duration) || null, effort: form.effort, weight })

    const setField = (key, val) => {
        setError(null)
        setForm(prev => ({ ...prev, [key]: val }))
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        const problem = getWorkoutError(exerciseTokens, form)
        if(problem) return setError(problem)
        send(item ? 'put' : 'post', item ? `/update/data/${item.id}` : '/create', getWorkoutData(exerciseTokens, form), item ? 'Workout updated' : 'Workout saved')
    }

    const handleDelete = async () => {
        if(await askDelete('Delete this workout?', 'Your week will be counted without it')) send('delete', `/delete/${item.id}`, undefined, 'Workout deleted')
    }

    const getEstimate = () => {
        if(!weight) return <>Add your weight in <a href='/medstory/mybody'>My Body</a> to see the calories you burn.</>
        if(total.calorie === null) return 'Fill in the total minutes to see the calories you burn.'
        return <>You burned about <b>{total.calorie.toLocaleString('en-US')} kcal</b> in {total.minutes} minutes.{total.is_partial && ' Exercises without a time are not counted. Fill in the total minutes to add them.'}</>
    }

    return (
        <form className='haid-form' onSubmit={handleSubmit} noValidate>
            <button type='button' className='d-none' ref={closeRef} data-bs-dismiss='modal' aria-label='Close form'></button>
            <div className='workout-pair'>
                <div className='form-floating'>
                    <input type='datetime-local' className='form-control' id='workout-time-input' max={toInput(new Date())} value={form.workout_at} onChange={(e) => setField('workout_at', e.target.value)}/>
                    <label htmlFor='workout-time-input'>When did you do it?</label>
                </div>
                <div className='form-floating'>
                    <input type='text' className='form-control' id='workout-name-input' placeholder='Name' autoComplete='off' maxLength={max_name} value={form.workout_name} onChange={(e) => setField('workout_name', e.target.value)}/>
                    <label htmlFor='workout-name-input'>Name, like Push day (optional)</label>
                </div>
            </div>
            {/* The notes have a date but no time */}
            <ComponentWorkoutExercises id='workout' items={form.exercises} onchange={(val) => setField('exercises', val)} ondate={(date) => setField('workout_at', `${date}T${form.workout_at.slice(11, 16) || '12:00'}`)}/>
            <div>
                <div className='form-floating'>
                    <input type='text' inputMode='numeric' className='form-control' id='workout-duration-input' placeholder='Minutes' autoComplete='off' maxLength={6} aria-describedby='workout-duration-help' value={form.duration} onChange={(e) => setField('duration', e.target.value)}/>
                    <label htmlFor='workout-duration-input'>Total minutes (optional)</label>
                </div>
                <p className='form-text' id='workout-duration-help'>The whole workout, with the rest between your sets. The time that is left goes to the exercises without their own minutes.</p>
            </div>
            <fieldset className='type-picker'>
                <legend>How hard was it?</legend>
                {
                    efforts.map(({ key, name }) => (
                        <label key={key}>
                            <input type='radio' className='visually-hidden' name='effort' value={key} checked={form.effort === key} onChange={() => setField('effort', key)}/>
                            <span>{name}</span>
                        </label>
                    ))
                }
            </fieldset>
            <div className='form-floating'>
                <textarea className='form-control' id='workout-note-input' placeholder='Note' maxLength={255} style={{ minHeight: '90px' }} value={form.note} onChange={(e) => setField('note', e.target.value)}></textarea>
                <label htmlFor='workout-note-input'>Note, like how it felt (optional)</label>
            </div>
            <p className='workout-estimate' id='workout-estimate' role='status'>{getEstimate()}</p>
            <FormEnd error={error} isSubmitting={isSubmitting} ondelete={item && handleDelete} delete_text='Delete this workout'/>
        </form>
    )
}

const ManagePlan = ({item, start, onchange}) => {
    //Initial variable
    const [form, setForm] = useState(() => ({
        workout_name: item?.workout_name ?? '',
        day: item?.day ?? start?.day ?? 'Mon',
        time: item?.time?.slice(0, 5) ?? '',
        exercises: getRows(item?.workout_plan_exercise)
    }))
    const { error, setError, isSubmitting, closeRef, send } = useSend(onchange)

    const setField = (key, val) => {
        setError(null)
        setForm(prev => ({ ...prev, [key]: val }))
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        const problem = getPlanError(exerciseTokens, form)
        if(problem) return setError(problem)
        send(item ? 'put' : 'post', item ? `/plan/update/data/${item.id}` : '/plan/create', getPlanData(exerciseTokens, form), item ? 'Plan updated' : 'Plan saved')
    }

    const handleDelete = async () => {
        if(await askDelete('Delete this plan?', 'The workouts you already did stay in your log')) send('delete', `/plan/delete/${item.id}`, undefined, 'Plan deleted')
    }

    return (
        <form className='haid-form' onSubmit={handleSubmit} noValidate>
            <button type='button' className='d-none' ref={closeRef} data-bs-dismiss='modal' aria-label='Close form'></button>
            <div className='workout-pair'>
                <div className='form-floating'>
                    <select className='form-select' id='plan-day-input' value={form.day} onChange={(e) => setField('day', e.target.value)}>
                        {day_names.map(key => <option key={key} value={key}>{full_days[key]}</option>)}
                    </select>
                    <label htmlFor='plan-day-input'>Every week on</label>
                </div>
                <div className='form-floating'>
                    <input type='time' className='form-control' id='plan-time-input' value={form.time} onChange={(e) => setField('time', e.target.value)}/>
                    <label htmlFor='plan-time-input'>Time (optional)</label>
                </div>
            </div>
            <div className='form-floating'>
                <input type='text' className='form-control' id='plan-name-input' placeholder='Name' autoComplete='off' maxLength={max_name} value={form.workout_name} onChange={(e) => setField('workout_name', e.target.value)}/>
                <label htmlFor='plan-name-input'>Name, like Push day (optional)</label>
            </div>
            <ComponentWorkoutExercises id='plan' items={form.exercises} onchange={(val) => setField('exercises', val)}/>
            <FormEnd error={error} isSubmitting={isSubmitting} ondelete={item && handleDelete} delete_text='Delete this plan'/>
        </form>
    )
}

// The record in the form, key resets the form every time it is opened
export const useWorkoutForm = () => {
    const [selected, setSelected] = useState({ key: 0, item: null, start: null })
    const openForm = (item, start) => setSelected(prev => ({ key: prev.key + 1, item: item ?? null, start: start ?? null }))

    return { selected, openForm }
}

/**
 * What the form starts with when a plan is done. A day that is over keeps its own date, and a day that still comes is done now
 *
 * @param {Object} plan - The row of the API
 * @param {number} day - The day of the plan in this week, as a whole number
 * @param {number} today
 */
export const getPlanStart = (plan, day, today) => {
    const now = new Date()
    const date = new Date(`${new Date(day * 86400000).toISOString().slice(0, 10)}T${plan.time?.slice(0, 5) ?? '12:00'}`)
    return {
        workout_name: plan.workout_name,
        workout_at: (day < today || (day === today && plan.time && date < now) ? date : now).toISOString(),
        workout_plan_id: plan.id,
        workout_exercise: plan.workout_plan_exercise
    }
}

/**
 * The form of a workout, for all the Workout pages
 *
 * @param {Object} props.selected - From useWorkoutForm. Without an item it is a new workout
 * @param {number} props.weight - Body weight in kg, for the calories
 * @param {Function} props.onchange - Loads the workouts again
 */
export default function ComponentWorkoutModal({selected, weight, onchange}) {
    // Only the form is reset, bootstrap needs the modal itself to stay
    return (
        <ComponentModal id='manageWorkout' size='modal-lg' title={selected.item ? 'Edit workout' : 'Log a workout'} button_template={<></>} body={
            <ManageWorkout key={selected.key} item={selected.item} start={selected.start} weight={weight} onchange={onchange}/>
        }/>
    )
}

export function ComponentPlanModal({selected, onchange}) {
    return (
        <ComponentModal id='managePlan' size='modal-lg' title={selected.item ? 'Edit plan' : 'Plan a workout'} button_template={<></>} body={
            <ManagePlan key={selected.key} item={selected.item} start={selected.start} onchange={onchange}/>
        }/>
    )
}

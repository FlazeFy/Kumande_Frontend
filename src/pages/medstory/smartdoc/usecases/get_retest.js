"use client"
import React, { useCallback, useEffect, useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { getLocal } from '../../../../modules/storages/local'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBell } from '@fortawesome/free-solid-svg-icons'
import { fetchRows } from '../../../../modules/body/fetch_data'
import { getDayLabel } from '../../../../modules/helpers/date'
import { getDayText, toDate, toDay } from '../../../../modules/helpers/haid'
import { getNumberTitle, joinNames } from '../../../../modules/smartdoc/briefing'
import { findReminder, getReminderData, getReminderDate, getReminderDays } from '../../../../modules/smartdoc/retest'
import haidPhaseTokens from '../../../../design_token/variable/haid_phase'
import ComponentLoading from '../../../../atoms/loading'

const max_days = 730
const full_date = { day: 'numeric', month: 'long', year: 'numeric' }
const getDate = (day) => getDayLabel(day, full_date)

export default function GetRetest({doc}) {
    //Initial variable
    const { body, retests, today, sources: { tests } } = doc
    const token = getLocal('token_key')
    const [reminders, setReminders] = useState([])
    const [isSaving, setIsSaving] = useState(false)

    // Without the reminders the dates are still right, only the ones that are already set are not shown
    const fetchReminders = useCallback(() => fetchRows('/reminder', token)
        .then(rows => setReminders(getReminderDays(rows, today)))
        .catch(() => setReminders([])), [token, today])

    useEffect(() => {
        fetchReminders()
    }, [fetchReminders])

    // Services
    const addReminder = async (group) => {
        const answer = await Swal.fire({
            title: 'When should we remind you?',
            text: 'The message only says that it is time for a health test. It never has your numbers or the name of the test.',
            input: 'date',
            inputLabel: 'Day of the reminder',
            inputValue: getReminderDate(group, today),
            inputAttributes: { min: toDate(today + 1), max: toDate(today + max_days) },
            inputValidator: (val) => !val || toDay(val) <= today || toDay(val) > today + max_days ? 'Pick a day after today, 2 years from now at most' : undefined,
            showCancelButton: true,
            confirmButtonText: 'Set reminder'
        })
        if(!answer.isConfirmed) return

        setIsSaving(true)
        try {
            const response = await Axios.post(`${process.env.GATSBY_API_URL}/api/v1/reminder/add`, getReminderData(answer.value), {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            })
            await fetchReminders()

            const data = response.data?.data
            const date = getDate(toDay(answer.value))
            // An API that doesn't know this kind of reminder also answers that it is saved
            if(!data?.id_rel_reminder) Swal.fire({ icon: 'warning', title: 'Not turned on', text: "The reminder is saved, but it isn't turned on. Write the date down for now." })
            else if(data.channels?.length === 0) Swal.fire({ icon: 'warning', title: 'Saved, but we can\'t reach you yet', text: 'Connect Telegram or LINE in your profile, otherwise you will not get the message.' })
            else Swal.fire({ icon: 'success', title: 'Success!', text: `We remind you on ${date}` })
        } catch (error) {
            const result = error.response?.data?.result
            const detail = result && typeof result === 'object' ? Object.values(result).flat()[0] : error.response?.data?.message
            Swal.fire({ icon: 'error', title: 'Something went wrong!', text: detail ?? 'The reminder is not saved' })
        } finally {
            setIsSaving(false)
        }
    }

    const getHint = ({ moved, phase }) => {
        if(moved === 'same') return `This day is in your ${haidPhaseTokens[phase].name.toLowerCase()} phase, like last time, so you can compare the two.`
        if(moved === 'after_haid') return 'This day is just after your haid, because the number can be at its lowest during it.'
        return null
    }

    const getItem = (item) => (
        <li key={item.key} data-metric={item.key}>
            <p><b>{getNumberTitle(item.reading)}</b>{item.tested_day !== null && <span className='card-caption'> Tested on {getDate(item.tested_day)}</span>}</p>
            <p>{item.text}</p>
            {getHint(item) && <p>{getHint(item)}</p>}
        </li>
    )

    const getGroup = (group) => {
        const reminder = findReminder(reminders, group)
        const is_due = group.state === 'due'

        return (
            <li key={group.day} data-state={group.state}>
                <div className='smart-day'>
                    <b>{is_due ? 'As soon as you can' : getDate(group.day)}</b>
                    <span className={`level-chip ${group.state === 'later' ? '' : 'is-warning'}`}>{is_due ? 'Due now' : `In ${getDayText(group.day - today)}`}</span>
                    {
                        reminder !== null ? 
                            <a href='/medstory/reminder'><FontAwesomeIcon icon={faBell}/> Reminder on {getDayLabel(reminder)}</a>
                        : 
                            <button type='button' className='btn btn-light' disabled={isSaving} onClick={() => addReminder(group)}><FontAwesomeIcon icon={faBell}/> Remind me</button>
                    }
                </div>
                <ul>{group.items.map(getItem)}</ul>
            </li>
        )
    }

    const getContent = () => {
        if(body.status === 'loading' || tests.status === 'loading') return <ComponentLoading type='picks'/>
        if(body.status === 'error') return <p className='mb-0'>We couldn't load your body info. <button type='button' className='btn btn-link p-0 align-baseline' onClick={body.refresh}>Try again</button></p>
        if(Object.keys(body.readings).length === 0) return <p className='mb-0'>Add your body numbers first, then you see here when to test them again. <a href='/medstory/mybody'>Open My Body Info</a></p>

        const { groups, doctor, unknown } = retests
        return (
            <>
                {tests.status === 'error' && <p className='smart-notice' role='alert'>We couldn't load your older tests, so a date can be too early. <button type='button' className='btn btn-link p-0 align-baseline' onClick={tests.refresh}>Try again</button></p>}
                {
                    groups.length + doctor.length > 0 &&
                        <ol className='smart-plan'>
                            {
                                doctor.length > 0 &&
                                    <li data-state='doctor'>
                                        <div className='smart-day'>
                                            <b>Your doctor decides</b>
                                            <span className='level-chip is-danger'>Ask a doctor</span>
                                        </div>
                                        <ul>{doctor.map(getItem)}</ul>
                                    </li>
                            }
                            {groups.map(getGroup)}
                        </ol>
                }
                {unknown.length > 0 && <p className='mb-0'>There is no usual time for {joinNames(unknown.map(dt => getNumberTitle(dt.reading)))}. Ask your doctor when to test it again.</p>}
                {groups.length + doctor.length + unknown.length === 0 && <p className='mb-0'>None of your tests has to be repeated because of its result. Your doctor can still ask for a regular check.</p>}
            </>
        )
    }

    return (
        <section className='card-box' id='retest'>
            <h2 className='card-title'>When to test again</h2>
            <p className='card-caption'>The usual time to repeat a test that was not normal. The date of your own doctor always comes first.</p>
            {getContent()}
        </section>
    )
}

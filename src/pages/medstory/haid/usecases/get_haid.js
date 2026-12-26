"use client"
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { getLocal } from '../../../../modules/storages/local'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faDroplet, faPlus, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons'
import { getCycleFlags, getDayText, getHaidSummary, getToday, toDate } from '../../../../modules/helpers/haid'
import { getListData } from '../../../../modules/helpers/converter'
import useBodyCheck from '../../../../modules/body/use_body_check'
import haidPhaseTokens from '../../../../design_token/variable/haid_phase'
import ComponentAlertBox from '../../../../molecules/alert_box'
import ComponentModal from '../../../../molecules/modal'
import ComponentPhaseRing from '../../../../molecules/phase_ring'
import ComponentLoading from '../../../../atoms/loading'
import GetHaidCalendar from './get_haid_calendar'
import GetHaidHistory from './get_haid_history'
import GetPhaseBody from './get_phase_body'
import GetPhaseRecommendation from './get_phase_recommendation'
import ManageHaid from './manage_haid'

const modal = { 'data-bs-toggle': 'modal', 'data-bs-target': '#manageHaid' }
const getDateText = (day) => new Date(`${toDate(day)}T00:00`).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })

export default function GetHaid({ctx}) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [items, setItems] = useState([])
    // The record in the form, key resets the form every time it is opened
    const [selected, setSelected] = useState({ key: 0, item: null })
    const token = getLocal('token_key')
    const summary = useMemo(() => getHaidSummary(items), [items])
    const body = useBodyCheck(summary)

    const fetchHaid = useCallback(() => {
        return fetch(`${process.env.GATSBY_API_URL}/api/v1/haid`, {
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => {
            // Nothing saved yet
            if(res.status === 404) return []
            if(!res.ok) throw new Error('Your haid data could not be loaded. Try again in a moment.')
            return res.json().then(result => getListData(result.data) ?? [])
        })
        .then(result => {
            setItems(result)
            setError(null)
        })
        .catch(error => setError(error))
        .finally(() => setIsLoaded(true))
    }, [token])

    useEffect(() => {
        fetchHaid()
    }, [fetchHaid])

    const openForm = (item) => setSelected(prev => ({ key: prev.key + 1, item: item }))
    const openAdd = (date) => openForm({ start_date: date ?? getToday(), end_date: null, note: null, phase_config: null })

    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context={ctx}/>
    } else if (!isLoaded) {
        return <ComponentLoading type='haid'/>
    }

    const { latest, current, late, next_haid, is_stale, average_cycle, average_period, total_cycle, today } = summary
    const { is_unusual_cycle, is_long_haid } = getCycleFlags(summary)
    const is_open = latest && !latest.item.end_date && current && today - latest.start < 15

    return (
        <>
            {
                !latest ?
                    <div className='page-panel haid-empty'>
                        <span className='card-icon is-danger'><FontAwesomeIcon icon={faDroplet}/></span>
                        <h2>Start with your last haid</h2>
                        <p>Add the first day of it. We work out your phases from there, and adjust them each time you add a new one.</p>
                        <button className='btn btn-primary' {...modal} onClick={() => openAdd()}><FontAwesomeIcon icon={faPlus}/> Add haid</button>
                    </div>
                :
                    <div className='haid-grid'>
                        <section className='card-box haid-now'>
                            <ComponentPhaseRing cycle={latest} day={current?.day}>
                                {
                                    current ?
                                        <>
                                            <span>Day {current.day}</span>
                                            <b id='current-phase-holder'>{haidPhaseTokens[current.name].name}</b>
                                            <span>{late > 0 ? `${getDayText(late)} late` : today === next_haid ? 'Haid due today' : `Haid in ${getDayText(next_haid - today)}`}</span>
                                        </>
                                    :
                                        <b>No recent haid</b>
                                }
                            </ComponentPhaseRing>
                            {is_stale && <p>Your last haid here started {getDayText(today - latest.start)} ago. Add the latest one to see your phase again.</p>}
                            <div className='haid-action'>
                                {
                                    is_open && 
                                        <button className='btn btn-light' {...modal} onClick={() => openForm({ ...latest.item, end_date: getToday() })}>Haid ended</button>
                                }
                                <button className='btn btn-primary' {...modal} onClick={() => openAdd()}><FontAwesomeIcon icon={faPlus}/> Add haid</button>
                            </div>
                            <div className='haid-stats'>
                                <div><span>Average cycle</span><b>{getDayText(average_cycle)}</b></div>
                                <div><span>Average haid</span><b>{getDayText(average_period)}</b></div>
                                <div><span>Next haid</span><b>{is_stale ? '-' : getDateText(next_haid)}</b></div>
                            </div>
                            {total_cycle === 0 && <p className='card-caption'>Your own average starts after your second haid. Until then we use a 28 day cycle.</p>}
                        </section>
                        <GetPhaseRecommendation current={current?.name} body={body}/>
                        <GetPhaseBody body={body} summary={summary}/>
                        {
                            (is_unusual_cycle || is_long_haid) &&
                                <p className='haid-notice'><FontAwesomeIcon icon={faTriangleExclamation}/> 
                                    <span>Your average {is_long_haid ? `haid is ${getDayText(average_period)}` : `cycle is ${getDayText(average_cycle)}`}. Most adults have a cycle of 21 to 35 days and a haid of up to 7 days. It can be normal for you, but it is worth asking a doctor.</span>
                                </p>
                        }
                        <GetHaidCalendar summary={summary} gender={body.gender} modal={modal} onadd={openAdd} onedit={openForm}/>
                        <GetHaidHistory summary={summary} modal={modal} onedit={openForm}/>
                    </div>
            }
            <p className='haid-disclaimer'>Phases and dates are estimates. They don't fit if you are pregnant, breastfeeding, or using hormonal birth control. Don't use them as birth control or in place of medical advice.</p>
            {/* Only the form is reset, bootstrap needs the modal itself to stay */}
            <ComponentModal id='manageHaid' title={selected.item?.id ? 'Edit haid' : 'Add haid'} button_template={<></>} body={
                <ManageHaid key={selected.key} item={selected.item} items={items} onchange={fetchHaid}/>
            }/>
        </>
    )
}

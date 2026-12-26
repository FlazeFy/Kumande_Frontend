"use client"
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { getLocal } from '../../../../modules/storages/local'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faDroplet, faPlus, faTriangleExclamation } from '@fortawesome/free-solid-svg-icons'
import { getCycleFlags, getDayText, getHaidSummary, getToday } from '../../../../modules/helpers/haid'
import { getListData } from '../../../../modules/helpers/converter'
import useBodyCheck from '../../../../modules/body/use_body_check'
import ComponentMedstoryLayout from '../../../../organisms/medstory_layout'
import ComponentModal from '../../../../molecules/modal'
import ComponentLoading from '../../../../atoms/loading'
import GetHaidCalendar from './get_haid_calendar'
import GetHaidHistory from './get_haid_history'
import GetHaidNow from './get_haid_now'
import GetPhaseBody from './get_phase_body'
import GetPhaseRecommendation from './get_phase_recommendation'
import ManageHaid from './manage_haid'

const modal = { 'data-bs-toggle': 'modal', 'data-bs-target': '#manageHaid' }

export default function GetHaid() {
    //Initial variable
    const [error, setError] = useState(false)
    const [isLoaded, setIsLoaded] = useState(false)
    const [items, setItems] = useState([])
    // The record in the form, key resets the form every time it is opened
    const [selected, setSelected] = useState({ key: 0, item: null })
    // Raised after a change, so the findings of Ask SmartDoc are loaded again
    const [version, setVersion] = useState(0)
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
            if(!res.ok) throw new Error(`Haid answered ${res.status}`)
            return res.json().then(result => getListData(result.data) ?? [])
        })
        .then(result => {
            setItems(result)
            setError(false)
        })
        .catch(() => setError(true))
        .finally(() => setIsLoaded(true))
    }, [token])

    useEffect(() => {
        fetchHaid()
    }, [fetchHaid])

    const handleChange = async () => {
        await fetchHaid()
        setVersion(prev => prev + 1)
    }
    const openForm = (item) => setSelected(prev => ({ key: prev.key + 1, item: item }))
    const openAdd = (date) => openForm({ start_date: date ?? getToday(), end_date: null, note: null, phase_config: null })

    const { latest, average_cycle, average_period } = summary
    const { is_unusual_cycle, is_long_haid } = getCycleFlags(summary)

    const getBody = () => {
        if(!isLoaded) return <ComponentLoading type='haid'/>
        if(error) return <p className='smart-notice' role='alert'>We couldn't load your haid data. <button type='button' className='btn btn-link p-0 align-baseline' onClick={fetchHaid}>Try again</button></p>
        if(!latest) return (
            <div className='page-panel haid-empty'>
                <span className='card-icon is-danger'><FontAwesomeIcon icon={faDroplet}/></span>
                <h2>Start with your last haid</h2>
                <p>Add the first day of it. We work out your phases from there, and adjust them each time you add a new one.</p>
                <button className='btn btn-primary' {...modal} onClick={() => openAdd()}><FontAwesomeIcon icon={faPlus}/> Add haid</button>
            </div>
        )

        return (
            <div className='haid-stack'>
                <GetPhaseRecommendation current={summary.current?.name} body={body}/>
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
        )
    }

    const getSide = () => {
        if(!isLoaded) return <ComponentLoading type='haid_now'/>
        return !error && latest ? <GetHaidNow summary={summary} modal={modal} onadd={openAdd} onedit={openForm}/> : null
    }

    return (
        <ComponentMedstoryLayout active='haid' version={version} side={getSide()}>
            {getBody()}
            <p className='haid-disclaimer'>Phases and dates are estimates. They don't fit if you are pregnant, breastfeeding, or using hormonal birth control. Don't use them as birth control or in place of medical advice.</p>
            {/* Only the form is reset, bootstrap needs the modal itself to stay */}
            <ComponentModal id='manageHaid' title={selected.item?.id ? 'Edit haid' : 'Add haid'} button_template={<></>} body={
                <ManageHaid key={selected.key} item={selected.item} items={items} onchange={handleChange}/>
            }/>
        </ComponentMedstoryLayout>
    )
}

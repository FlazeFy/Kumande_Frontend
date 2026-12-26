"use client"
import React, { useCallback } from 'react'
import { useState, useEffect } from "react"
import { getLocal } from '../../../../modules/storages/local'
import ComponentSegmentBar from '../../../../molecules/segment_bar'
import ComponentVitalCard from '../../../../molecules/vital_card'
import { convertDatetime, getCleanTitleFromCtx, ucFirstChar, ucFirstWord } from '../../../../modules/helpers/converter'
import { getReadings, metrics } from '../../../../modules/body/metric'
import { getCycleAlerts, getReadingNotes } from '../../../../modules/body/haid_relation'
import useHaidRelation from '../../../../modules/body/use_haid_relation'
import { toDate } from '../../../../modules/helpers/haid'
import ComponentCycleAlert from '../../../../molecules/cycle_alert'
import ComponentPhaseChip from '../../../../atoms/phase_chip'
import GetManageBody from './get_manage_body'
import PostBodyInfo from './post_body_info'
import Swal from 'sweetalert2'
import Axios from 'axios'
import GetDataTable from '../../../../modules/templates/get_data_table'
import { faTriangleExclamation } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import ComponentAlertBox from '../../../../molecules/alert_box'
import ComponentLoading from '../../../../atoms/loading'

const getLevelChip = (level) => {
    const tone = level === 'Very Low' ? 'calm' : level === 'Low' ? 'good' : level === 'Moderate' ? 'warning' : 'danger'

    return <span className={`level-chip is-${tone}`}>{level}</span>
}

export default function GetMyBodyInfo({ctx, onchange, children}) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const token = getLocal("token_key")
    const [items, setItems] = useState(null)
    const { summary: haid_summary, metric_rules } = useHaidRelation()

    // Analyze
    const [itemsBloodPreasure, setItemsBloodPreasure] = useState(null)
    const [summaryBloodPreasure,setSummaryBloodPreasure] = useState(null)
    const [itemsBloodGlucose, setItemsBloodGlucose] = useState(null)
    const [summaryBloodGlucose,setSummaryBloodGlucose] = useState(null)
    const [summaryCalorieAll, setSummaryCalorieAll] = useState(null)
    const [summaryGout, setSummaryGout] = useState(null)
    const [itemsGout, setGeneralGout] = useState(null)
    
    const fetchBodyInfo = useCallback(() => {
        return fetch(`${process.env.GATSBY_API_URL}/api/v1/user/body_info`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json().then(result => ({status: res.status, result: result})))
        .then(({status, result}) => {
            setIsLoaded(true)
    
            if (status === 200) {
                setItems(result.data)
                return result.data
            } else if (status === 404) {
                // A new user has no body info yet
                setItems(null)
                return null
            } else {
                setItems(null)
                throw new Error('Failed to fetch body info')
            }
        })
        .catch(error => {
            Swal.fire({
                title: 'Error!',
                text: 'Something went wrong. Call the Admin!',
                icon: 'error',
            });
    
            if (getLocal(ctx + "_sess") !== null) {
                const sessionData = JSON.parse(getLocal(ctx + "_sess"))
                setIsLoaded(true)
                setItems(sessionData)
                return sessionData
            } else {
                setIsLoaded(true)
                setError(error)
                throw error
            }
        })
    }, [token, ctx])

    const fetchAnalyze = useCallback(async (blood_pressure, blood_glucose, calorie, height, weight, gout) => {
        const formatDate = (date) => {
            const d = new Date(date)
            const year = d.getFullYear()
            const month = String(d.getMonth() + 1).padStart(2, '0')
            const day = String(d.getDate()).padStart(2, '0')
            return `${year}-${month}-${day}`
        };
        
        const dateNow = formatDate(new Date())

        try {
            const data = {
                blood_pressure: blood_pressure,
                blood_glucose: blood_glucose,
                calorie:calorie,
                height:height,
                weight:weight,
                date:dateNow,
                gout:gout
            }
            let response = await Axios.post(`${process.env.GATSBY_ANALYZE_API_URL}/api/v1/analyze/consume_data/consume_body_relation`, JSON.stringify(data), {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'X-Custom-Header': '157c5f24-8f7f-11ee-b9d1-0242ac120002'
                }
            })
            
            if(response.status === 200){
                setItemsBloodPreasure(response.data.general_analyze_blood_preasure)
                setSummaryBloodPreasure(response.data.summary_analyze_blood_preasure)
                setItemsBloodGlucose(response.data.general_analyze_blood_glucose)
                setSummaryBloodGlucose(response.data.summary_analyze_blood_glucose)
                setSummaryCalorieAll(response.data.summary_all_calorie)
                setSummaryGout(response.data.summary_analyze_gout)
                setGeneralGout(response.data.general_analyze_gout)
            } else {
                Swal.fire({
                    icon: "error",
                    title: "Oops...",
                    text: "Something went wrong!",
                })
            }
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: "Something went wrong!",
            })
        }
    }, [])

    const fetchAll = useCallback(() => {
        return fetchBodyInfo()
            .then(bodyInfo => {
                if(!bodyInfo) return null
                const blood_pressure = bodyInfo.blood_pressure
                const blood_glucose = bodyInfo.blood_glucose
                const calorieDaily = bodyInfo.result
                const height = bodyInfo.height
                const weight = bodyInfo.weight
                const gout = bodyInfo.gout

                // The analyze service needs all of them, and they are optional
                if(![blood_pressure, blood_glucose, calorieDaily, height, weight, gout].every(Boolean)) return null
                return fetchAnalyze(blood_pressure, blood_glucose, calorieDaily, height, weight, gout)
            })
            .catch(error => {
                console.error('Error:', error);
            });
    }, [fetchBodyInfo, fetchAnalyze]);

    useEffect(() => {
        fetchAll()
    }, [fetchAll]);

    const handleChange = () => {
        fetchAll()
        onchange()
    }
    
    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context={getCleanTitleFromCtx(ctx)}/>
    } else if (!isLoaded) {
        return (
            <ComponentLoading type="vitals"/>
        )
    } else {
        const columnsBloodPreasure = [
            { name: 'Consume Name', selector: row => ucFirstWord(row.consume_name), sortable: true },
            { name: 'Calorie', selector: row => `${row.calorie} Cal`, sortable: true },
            { name: 'Sodium / 100 g', selector: row => `${row.sodium} mg`, sortable: true },
            { name: 'Status', selector: row => 
                getLevelChip(row.sodium_status),
                sortable: true 
            },
        ];
        const columnsBloodGlucose = [
            { name: 'Consume Name', selector: row => ucFirstWord(row.consume_name), sortable: true },
            { name: 'Calorie', selector: row => `${row.calorie} Cal`, sortable: true },
            { name: 'Sugar / 100 g', selector: row => `${row.sugar} g`, sortable: true },
            { name: 'Sugar Status', selector: row => 
                getLevelChip(row.sugar_status),
                sortable: true 
            },
            { name: 'Carbohydrates / 100 g', selector: row => `${row.carbohydrate} g`, sortable: true },
            { name: 'Carbohydrates Status', selector: row => 
                getLevelChip(row.carbohydrate_status),
                sortable: true 
            },
            { name: 'Dietary Fiber / 100 g', selector: row => `${row.dietary_fiber} g`, sortable: true },
            { name: 'Dietary Fiber Status', selector: row => 
                getLevelChip(row.dietary_fiber_status),
                sortable: true 
            },
        ];
        const columnsGout = [
            { name: 'Consume Name', selector: row => ucFirstWord(row.consume_name), sortable: true },
            { name: 'Calorie', selector: row => `${row.calorie} Cal`, sortable: true },
            { name: 'Saturated Fats / 100 g', selector: row => `${row.saturated_fats} g`, sortable: true },
            { name: 'Status', selector: row => 
                getLevelChip(row.saturated_fats_status),
                sortable: true 
            },
        ];

        const readings = getReadings(items)
        const filled = metrics.filter(dt => readings[dt.key])
        const missing = metrics.filter(dt => !readings[dt.key])
        const summaries = { blood_pressure: summaryBloodPreasure, blood_glucose: summaryBloodGlucose, gout: summaryGout }
        const relation = { rules: metric_rules, readings, summary: haid_summary }
        const notes = getReadingNotes(relation)
        const phase = haid_summary?.current

        const analyzes = [
            { title: 'Blood Pressure', data: itemsBloodPreasure, columns: columnsBloodPreasure },
            { title: 'Glucose', data: itemsBloodGlucose, columns: columnsBloodGlucose },
            { title: 'Gout', data: itemsGout, columns: columnsGout }
        ].filter(dt => dt.data)

        return (
            <>
                <div className='card-head'>
                    <div>
                        <h2 className='card-title'>My Body Info</h2>
                        {items?.created_at && <p className='card-caption'>Last Updated at {convertDatetime(items.created_at,'calendar')}</p>}
                    </div>
                    <div className='d-flex flex-wrap gap-2'>
                        <PostBodyInfo onchange={handleChange}/>
                        <GetManageBody ctx={"manage_body"} haid_summary={haid_summary} onchange={handleChange}/>
                    </div>
                </div>
                {
                    summaryCalorieAll &&
                        <p className='vital-notice'><FontAwesomeIcon icon={faTriangleExclamation}/> {summaryCalorieAll}</p>
                }
                {phase && <p className='cycle-now'><ComponentPhaseChip phase={phase}/> Day {phase.day} of your cycle. <a href='/medstory/haid'>Open Haid Monitoring</a></p>}
                <ComponentCycleAlert alerts={getCycleAlerts(relation)}/>
                <div className='vital-grid'>
                    {
                        filled.map(({ key, name, hint, unit }) => {
                            const { value, status, tone, normal, percentage, ...reading } = readings[key]
                            const { day, phase: test_phase, texts } = notes[key]

                            return (
                                <ComponentVitalCard key={key} title={name} status={status} tone={tone} value={value} unit={unit} percentage={percentage} summary={summaries[key]} notes={texts}
                                    range={<>{hint && <>{ucFirstChar(hint)}<br/></>}{normal}{day !== null && <><br/>Tested {toDate(day)}</>}{test_phase && <><br/><ComponentPhaseChip phase={test_phase}/></>}</>}>
                                    {
                                        key === 'blood_pressure' ?
                                            <div className='vital-pressure'>
                                                <p><span>Systolic</span> <b>{reading.systolic}</b></p>
                                                <ComponentSegmentBar value={reading.systolic} max={140} label={`Systolic ${reading.systolic}, ${reading.systolic_status}`} total={12}/>
                                                <p><span>Diastolic</span> <b>{reading.diastolic}</b></p>
                                                <ComponentSegmentBar value={reading.diastolic} max={90} label={`Diastolic ${reading.diastolic}, ${reading.diastolic_status}`} total={12}/>
                                            </div>
                                        : undefined
                                    }
                                </ComponentVitalCard>
                            )
                        })
                    }
                </div>
                {
                    missing.length > 0 &&
                        <div className='body-missing'>
                            <p className='card-caption'>Not filled in yet, and all optional</p>
                            {missing.map(dt => <span className='level-chip' key={dt.key}>{dt.name}</span>)}
                        </div>
                }
                {children}
                <h2 className='card-title mt-5'>What You Ate</h2>
                <p className='card-caption mb-3'>How each meal relates to your numbers.</p>
                {
                    analyzes.length > 0 ?
                        analyzes.map(dt => (
                            <section className='vital-analyze' key={dt.title}>
                                <h3 className='card-title'>{dt.title}</h3>
                                <GetDataTable data={dt.data} columns={dt.columns}/>
                            </section>
                        ))
                    :
                        <p className='card-caption'>Nothing to compare yet. This needs your blood pressure, glucose, gout, weight, height, and daily calorie.</p>
                }
            </>
        )
    }
}

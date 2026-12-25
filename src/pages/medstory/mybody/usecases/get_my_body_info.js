"use client"
import React, { useCallback } from 'react'
import { useState, useEffect } from "react"
import { getLocal } from '../../../../modules/storages/local'
import ComponentSegmentBar from '../../../../molecules/segment_bar'
import ComponentVitalCard from '../../../../molecules/vital_card'
import { convertDatetime, getCleanTitleFromCtx, ucFirstWord } from '../../../../modules/helpers/converter'
import GetManageBody from './get_manage_body'
import Swal from 'sweetalert2'
import Axios from 'axios'
import GetDataTable from '../../../../modules/templates/get_data_table'
import { faTriangleExclamation } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import ComponentTextMessageNoData from '../../../../atoms/text_message_no_data'
import ComponentAlertBox from '../../../../molecules/alert_box'
import ComponentLoading from '../../../../atoms/loading'

const getLevelChip = (level) => {
    const tone = level === 'Very Low' ? 'calm' : level === 'Low' ? 'good' : level === 'Moderate' ? 'warning' : 'danger'

    return <span className={`level-chip is-${tone}`}>{level}</span>
}

export default function GetMyBodyInfo({ctx}) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const token = getLocal("token_key")
    const [items, setItems] = useState(null)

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

    const fetchAnalyze = async (blood_pressure, blood_glucose, calorie, height, weight, gout) => {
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
    }

    useEffect(() => {
        fetchBodyInfo()
            .then(bodyInfo => {
                const blood_pressure = bodyInfo.blood_pressure
                const blood_glucose = bodyInfo.blood_glucose
                const calorieDaily = bodyInfo.result
                const height = bodyInfo.height
                const weight = bodyInfo.weight
                const gout = bodyInfo.gout

                return fetchAnalyze(blood_pressure, blood_glucose, calorieDaily, height, weight, gout)
            })
            .catch(error => {
                console.error('Error:', error);
            });
    }, [fetchBodyInfo]);
    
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

        // Null when it was never measured, or zero in the older data
        const bmi = Number(items?.bmi) || null
        const glucose = Number(items?.blood_glucose) || null
        const gout = Number(items?.gout) || null
        const cholesterol = Number(items?.cholesterol) || null
        const [systolic, diastolic] = (items?.blood_pressure ?? '').split('/').map(Number)

        // BMI Status (Source : CDC)
        const bmi_status = bmi >= 30.0 ? 'Obesity' : 
            bmi >= 25.0 ? 'Overweight':
            bmi >= 18.5 ? 'Healthy Weight':
            'Underweight'

        // Glucose Status : Fasting (Source : CDC)
        const glucose_status = glucose >= 126 ? 'Diabetes' :
            glucose >= 100 ? 'Prediabetes' :
            glucose >= 70 ? 'Normal' :
            'Low'

        // Gout Status : Fasting (Source : https://www.medicalnewstoday.com/articles/uric-acid-level)
        const top_gout = items?.gender === 'male' ? 7.0 : 6.0
        const bottom_gout = items?.gender === 'male' ? 2.5 : 1.5
        const gout_status = gout > top_gout ? 'High' :
            gout >= bottom_gout ? 'Normal' :
            'Low'

        // Total Cholesterol Status (Source : https://www.healthline.com/health/high-cholesterol/levels-by-age#adults)
        // by gender
        const cholesterol_status = cholesterol >= 240 ? 'High' :
            cholesterol >= 200 ? 'Pre-High' :
            cholesterol >= 120 ? 'Normal' :
            'Low'

        // Blood Preasure (Source : https://www.health.harvard.edu/heart-health/reading-the-new-blood-pressure-guidelines)
        const systolic_status = systolic > 140 ? 'High' :
            systolic > 120 ? 'Pre-High' :
            systolic > 90 ? 'Normal' : 'Low'
        const diastolic_status = diastolic > 90 ? 'High' :
            diastolic > 80 ? 'Pre-High' :
            diastolic > 60 ? 'Normal' : 'Low'

        const getTone = (status) => 
            ['High', 'Diabetes', 'Obesity'].includes(status) ? 'danger' :
            ['Normal', 'Healthy Weight'].includes(status) ? 'good' : 'warning'
        const getPosition = (val, bottom, top) => (val - bottom) / (top - bottom) * 100

        // The card shows the more severe of the two
        const severity = ['good', 'warning', 'danger']
        const pressure_status = severity.indexOf(getTone(diastolic_status)) > severity.indexOf(getTone(systolic_status)) ? diastolic_status : systolic_status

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
                        {items && <p className='card-caption'>Last Updated at {convertDatetime(items.created_at,'calendar')}</p>}
                    </div>
                    <GetManageBody ctx={"manage_body"}/>
                </div>
                {
                    summaryCalorieAll &&
                        <p className='vital-notice'><FontAwesomeIcon icon={faTriangleExclamation}/> {summaryCalorieAll}</p>
                }
                <div className='vital-grid'>
                    <ComponentVitalCard title='Blood Pressure' status={pressure_status} tone={getTone(pressure_status)} value={systolic && diastolic ? `${systolic}/${diastolic}` : null}
                        range='Normal up to 120/80 mmHg' summary={summaryBloodPreasure}>
                        <div className='vital-pressure'>
                            <p><span>Systolic</span> <b>{systolic}</b></p>
                            <ComponentSegmentBar value={systolic} max={140} label={`Systolic ${systolic}, ${systolic_status}`} total={12}/>
                            <p><span>Diastolic</span> <b>{diastolic}</b></p>
                            <ComponentSegmentBar value={diastolic} max={90} label={`Diastolic ${diastolic}, ${diastolic_status}`} total={12}/>
                        </div>
                    </ComponentVitalCard>
                    <ComponentVitalCard title='Glucose' status={glucose_status} tone={getTone(glucose_status)} value={glucose} unit='mg/dL'
                        percentage={getPosition(glucose, 70, 126)} range='Normal 70 to 99 mg/dL' summary={summaryBloodGlucose}/>
                    <ComponentVitalCard title='Gout' status={gout_status} tone={getTone(gout_status)} value={gout} unit='mg/dL'
                        percentage={getPosition(gout, bottom_gout, top_gout)} range={`Normal ${bottom_gout} to ${top_gout} mg/dL`} summary={summaryGout}/>
                    <ComponentVitalCard title='Cholesterol' status={cholesterol_status} tone={getTone(cholesterol_status)} value={cholesterol} unit='mg/dL'
                        percentage={getPosition(cholesterol, 120, 240)} range='Normal 120 to 199 mg/dL'/>
                    <ComponentVitalCard title='BMI' status={bmi_status} tone={getTone(bmi_status)} value={bmi} unit='kg/m²'
                        percentage={getPosition(bmi, 18.5, 35.0)} range={items?.calorie_updated ? `Last Updated at ${convertDatetime(items.calorie_updated,'calendar')}` : 'Healthy 18.5 to 24.9'}/>
                </div>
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
                        <ComponentTextMessageNoData is_with_image={false} message="No Analyze Found"/>
                }
            </>
        )
    }
}

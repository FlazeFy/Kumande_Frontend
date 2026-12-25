"use client"
import React, { useCallback } from 'react'
import { useState, useEffect } from "react"
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import { getCleanTitleFromCtx, ucFirstWord } from '../../../modules/helpers/converter'
import { getTodayDate } from '../../../modules/helpers/generator'
import { getLocal } from '../../../modules/storages/local'
import ComponentAlertBox from '../../../molecules/alert_box'
import GetCalendarType from './get_calendar_type'
import ComponentLoading from '../../../atoms/loading'

export default function GetDailyCalendar(props) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [items, setItems] = useState([])
    const token = getLocal("token_key")
    const [month, setCurrentMonth] = useState(getTodayDate('month'))
    const [year, setCurrentYear] = useState(getTodayDate('year'))
    const event = []

    const getUrl = (type, month, year) => {
        if(type === 'daily_total_spending'){
            return `${process.env.GATSBY_API_URL}/api/v1/payment/total/month/${month}/year/${year}`
        } else if (type === 'daily_total_calorie'){
            return `${process.env.GATSBY_API_URL}/api/v1/consume/total/day/cal/month/${month}/year/${year}`
        } else if (type === 'daily_all_consume'){
            return ``
        }
    }

    const fetchCalendar = useCallback(() => {
        fetch(getUrl(props.ctx, month, year), {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json())
            .then(
            (result) => {
                setIsLoaded(true)
                setItems(result.data)        
            },
            (error) => {
                if(getLocal(props.ctx + "_sess") !== null){
                    setIsLoaded(true)
                    setItems(JSON.parse(getLocal(props.ctx + "_sess")))
                } else {
                    setIsLoaded(true)
                    setError(error)
                }
            }
        )
    }, [token, props.ctx, month, year])

    useEffect(() => {
        fetchCalendar()
    }, [fetchCalendar])

    const handleMonthChange = (info) => {
        setCurrentMonth(info.view.currentStart.getMonth() + 1)
        setCurrentYear(info.view.currentStart.getFullYear())
    }

    const fixNumber = (val) => {
        if(val < 10){
            return '0'+val
        } else {
            return val
        }
    }

    const getUnit = (total, type) => {
        if(type === 'daily_total_spending'){
            return `Rp. ${total}`
        } else if (type === 'daily_total_calorie'){
            return total + ` cal`
        } else if (type === 'daily_all_consume'){
            return ``
        }
    }

    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context={getCleanTitleFromCtx(props.ctx)}/>
    } else if (!isLoaded) {
        return (
            <ComponentLoading type="calendar"/>
        )
    } else {
        if(items){
            items.forEach((el)=> {
                event.push(
                    { 
                        title: getUnit(el['total'],props.ctx), 
                        date: `${year}-${fixNumber(month)}-${fixNumber(el['context'])}` 
                    }
                )
            })
        }
        
        return (
            <div className='page-panel'>
                <div className='card-head'>
                    <h2 className='card-title'>{getCleanTitleFromCtx(ucFirstWord(props.ctx))}</h2>
                    <GetCalendarType onchange={props.onchange}/>
                </div>
                <FullCalendar
                    plugins={[ dayGridPlugin ]}
                    initialView="dayGridMonth"
                    events={event}
                    datesSet={handleMonthChange}
                />
            </div>
        )
    }
}
  
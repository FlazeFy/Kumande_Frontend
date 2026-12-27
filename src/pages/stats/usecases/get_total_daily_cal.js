import React from 'react'
import { useState, useEffect } from "react"
import { getCleanTitleFromCtx } from '../../../modules/helpers/converter'
import { getTodayDate } from '../../../modules/helpers/generator'
import { getLocal, storeLocal } from '../../../modules/storages/local'
import { getTimezoneQuery } from '../../../modules/helpers/date'
import ComponentAlertBox from '../../../molecules/alert_box'
import ComponentLineChart from '../../../molecules/line_chart'
import ComponentLoading from '../../../atoms/loading'

export default function GetTotalDailyCal({ctx, filter_name}) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [items, setItems] = useState([])
    const token = getLocal("token_key")
    const yr =  getTodayDate('year')
    const mon = getTodayDate('month')
    const keyLimit = sessionStorage.getItem(`Line_limit_${filter_name}`)

    useEffect(() => {
        if(keyLimit == null){
            sessionStorage.setItem(`Line_limit_${filter_name}`, 5);
        }

        fetch(`${process.env.GATSBY_API_URL}/api/v1/consume/total/day/cal/month/`+mon+`/year/`+yr+`?${getTimezoneQuery()}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json())
            .then(
            (result) => {
                setIsLoaded(true)
                setItems(result.data)
                const item = result.data
                storeLocal(ctx + "_sess",JSON.stringify(item))             
            },
            (error) => {
                if(getLocal(ctx + "_sess") !== null){
                    setIsLoaded(true)
                    setItems(JSON.parse(getLocal(ctx + "_sess")))
                } else {
                    setIsLoaded(true)
                    setError(error)
                }
            }
        )
    },[ctx,mon,yr,token,keyLimit,filter_name])

    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context={getCleanTitleFromCtx(ctx)}/>
    } else if (!isLoaded) {
        return (
            <ComponentLoading type="line"/>
        )
    } else {
        return (
            <div className='container h-100 p-3'> 
                <h2 className='card-title'>{getCleanTitleFromCtx(ctx)}</h2>
                <ComponentLineChart items={items} filter_name={null}/>
            </div>
        )
    }
}
  
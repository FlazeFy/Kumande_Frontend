"use client"
import React from 'react'
import { useState, useEffect } from "react"
import { getTodayDate } from '../../../modules/helpers/generator'
import { getTimezoneQuery } from '../../../modules/helpers/date'
import Swal from 'sweetalert2'
import { getLocal } from '../../../modules/storages/local'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFire } from '@fortawesome/free-solid-svg-icons'

// Molecules
import ComponentSegmentBar from '../../../molecules/segment_bar'
import ComponentAlertBox from '../../../molecules/alert_box'
import { getCleanTitleFromCtx, getSingleData } from '../../../modules/helpers/converter'
import ComponentLoading from '../../../atoms/loading'

// meals : { status, total }, the calories of the local day. The API counts the day in UTC, so its total is only used when the meals can't be loaded
export default function GetFullfilCalorie({ctx, meals}) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [item, setItem] = useState(null)
    const token = getLocal("token_key")
    const date = getTodayDate('yyyy-MM-dd')

    useEffect(() => {
        fetch(`${process.env.GATSBY_API_URL}/api/v1/count/calorie/fulfill/`+date+`?${getTimezoneQuery()}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json())
            .then(
            (result) => {
                setIsLoaded(true)
                setItem(getSingleData(result.data))        
            },
            (error) => {
                Swal.fire({
                    icon: "error",
                    title: "Oops...",
                    text: "Something went wrong!",
                })
                if(getLocal(ctx + "_sess") !== null){
                    setIsLoaded(true)
                    setItem(JSON.parse(getLocal(ctx + "_sess")))
                } else {
                    setIsLoaded(true)
                    setError(error)
                }
            }
        )
    },[ctx, date, token])

    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context={getCleanTitleFromCtx(ctx)}/>
    } else if (!isLoaded || meals.status === 'loading') {
        return (
            <ComponentLoading type="stat"/>
        )
    } else {
        // total is null when nothing is logged today, target when the body data is empty
        const total = meals.status === 'ready' ? meals.total : parseInt(item?.total) || 0
        const target = parseInt(item?.target) || 0

        return (
            <a className="card-box is-blue stat-tile" id="today-calorie-holder" href="/history">
                <span className="card-icon is-white"><FontAwesomeIcon icon={faFire}/></span>
                <h2 className="card-title">{ctx}</h2>
                <p className="card-caption">{target === 0 ? 'Set your body data to get a target' : total > target ? `${total - target} Cal over your target` : `${target - total} Cal left for today`}</p>
                <p className="card-value" id="today_calories">{total} / <small>{target} Cal</small></p>
                <ComponentSegmentBar value={total} max={target} label="Calories today"/>
            </a>
        )
    }
}

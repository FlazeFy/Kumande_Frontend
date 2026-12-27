"use client"
import React from 'react'
import { useState, useEffect } from "react"
import { getCleanTitleFromCtx, getSingleData, numberToPrice } from '../../../modules/helpers/converter'
import { getTodayDate } from '../../../modules/helpers/generator'
import { getTimezoneQuery } from '../../../modules/helpers/date'
import Swal from 'sweetalert2'
import { getLocal } from '../../../modules/storages/local'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faWallet } from '@fortawesome/free-solid-svg-icons'
import ComponentAlertBox from '../../../molecules/alert_box'
import ComponentLoading from '../../../atoms/loading'

export default function GetAnalyticPaymentMonth({ctx}) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [item, setItem] = useState(null)
    const token = getLocal("token_key")
    const mon = getTodayDate('month')
    const yr =  getTodayDate('year')

    useEffect(() => {
        fetch(`${process.env.GATSBY_API_URL}/api/v1/analytic/payment/month/`+mon+'/year/'+yr+`?${getTimezoneQuery()}`, {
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
    },[ctx, mon, token, yr])

    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context={getCleanTitleFromCtx(ctx)}/>
    } else if (!isLoaded) {
        return (
            <ComponentLoading type="spending"/>
        )
    } else {
        const stats = [
            { title: 'Average / day', value: item?.average },
            { title: 'Highest day', value: item?.max },
            { title: 'Lowest day', value: item?.min }
        ]

        return (
            <section className="card-box">
                <div className="card-head">
                    <div className="d-flex align-items-center" style={{gap:"var(--spaceMD)"}}>
                        <span className="card-icon is-warning"><FontAwesomeIcon icon={faWallet}/></span>
                        <div>
                            <h2 className="card-title">{ctx}</h2>
                            <p className="card-caption">Everything you paid for this month</p>
                        </div>
                    </div>
                    <p className="card-value">Rp. {numberToPrice(item?.total ?? 0)}</p>
                </div>
                <div className="stat-strip" id="category-analytic-holder">
                    {
                        stats.map(dt => (
                            <div key={dt.title}>
                                <p className="card-caption">{dt.title}</p>
                                <p className="card-value">Rp. {numberToPrice(dt.value ?? 0)}</p>
                            </div>
                        ))
                    }
                </div>
            </section>
        )
    }
}

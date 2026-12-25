"use client"
import React from 'react'
import { getLocal } from '../../../modules/storages/local'
import { useState, useEffect } from "react"
import ComponentAlertBox from '../../../molecules/alert_box'
import { getCleanTitleFromCtx } from '../../../modules/helpers/converter'
import ComponentLoading from '../../../atoms/loading'

export default function GetExistedConsume({ctx}) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [item, setItem] = useState(null)
    const token = getLocal("token_key")
    
    useEffect(() => {
        fetch(`${process.env.GATSBY_API_URL}/api/v1/consume/list/select`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json())
            .then(
            (result) => {
                setIsLoaded(true)
                setItem(result.data) 
            },
            (error) => {
                if(getLocal(ctx + "_sess") !== null){
                    setIsLoaded(true)
                    setItem(JSON.parse(getLocal(ctx + "_sess")))
                } else {
                    setIsLoaded(true)
                    setError(error)
                }
            }
        )
    },[token,ctx])

    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context={getCleanTitleFromCtx(ctx)}/>
    } else if (!isLoaded) {
        return (
            <ComponentLoading type="field"/>
        )
    } else {
        return (
            <datalist id="consume_name_list">
                {
                    item ?
                        item.map((elmt, index) => (
                            <option value={elmt.slug_name} key={elmt.slug_name}>{elmt.consume_name}</option>
                        ))
                    :
                        <></>
                }
            </datalist>
        )
    }
}
  
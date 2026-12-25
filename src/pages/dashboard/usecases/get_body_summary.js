"use client"
import React, { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faDroplet, faWeightScale } from '@fortawesome/free-solid-svg-icons'

// Modules
import { getLocal } from '../../../modules/storages/local'
import { getSingleData } from '../../../modules/helpers/converter'

import ComponentLoading from '../../../atoms/loading'

export default function GetBodySummary() {
    //Initial variable
    const [item, setItem] = useState(null)
    const token = getLocal("token_key")

    useEffect(() => {
        fetch(`${process.env.GATSBY_API_URL}/api/v1/user/body_info`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json())
        .then(result => setItem(getSingleData(result.data) ?? {}))
        // Both tiles already have an empty state
        .catch(() => setItem({}))
    }, [token])

    if (!item) {
        return <><ComponentLoading type="tile"/><ComponentLoading type="tile"/></>
    }

    return (
        <>
            <a className="card-box stat-tile" href="/medstory/mybody">
                <span className="card-icon is-success"><FontAwesomeIcon icon={faWeightScale}/></span>
                <h2 className="card-title">Weight</h2>
                <p className="card-caption">{item.height ? `At ${item.height} cm tall` : 'Not recorded yet'}</p>
                <p className="card-value">{item.weight ?? '-'} <small>kg</small></p>
            </a>
            <a className="card-box stat-tile is-outline" href="/medstory/mybody">
                <span className="card-icon is-warning"><FontAwesomeIcon icon={faDroplet}/></span>
                <h2 className="card-title">Glucose</h2>
                <p className="card-caption">{item.blood_glucose ? 'Latest reading' : 'Not recorded yet'}</p>
                <p className="card-value">{item.blood_glucose ?? '-'} <small>mg/dL</small></p>
            </a>
        </>
    )
}

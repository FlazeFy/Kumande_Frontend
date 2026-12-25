"use client"
import React from 'react'
import { getLocal } from '../../../modules/storages/local'
import { useState, useEffect } from "react"

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBowlRice } from "@fortawesome/free-solid-svg-icons"
import { getListData, getSingleData } from '../../../modules/helpers/converter'
import { type_icon } from '../../../organisms/container_consume'
import ComponentLoading from '../../../atoms/loading'

const max_result = 6
const cleanName = (val) => (val ?? '').toLowerCase().trim().replace(/\s+/g, ' ')

// Same start first, then the full text anywhere, then the ones that share some of the words
const getScore = (name, search) => {
    if(name.startsWith(search)) return 3
    if(name.includes(search)) return 2

    const words = search.split(' ').filter(word => word.length > 2)
    return words.length > 0 ? words.filter(word => name.includes(word)).length / words.length : 0
}

export default function GetExistedConsume({search, onpick}) {
    //Initial variable
    const [isLoaded, setIsLoaded] = useState(false)
    const [isError, setIsError] = useState(false)
    const [items, setItems] = useState([])
    const token = getLocal("token_key")

    useEffect(() => {
        const headers = { Authorization: `Bearer ${token}` }
        const url = `${process.env.GATSBY_API_URL}/api/v1/consume`
        const getData = (res) => res.json().then(result => getListData(result.data) ?? [])

        Promise.all([
            fetch(`${url}/limit/100/order/desc/favorite/all/type/all/provide/all/calorie/all?page=1`, { headers }).then(getData),
            // The list still works when there is no photo at all
            fetch(`${url}/gallery`, { headers }).then(getData).catch(() => [])
        ])
            .then(([consumes, galleries]) => {
                const images = {}
                galleries.forEach(dt => {
                    images[cleanName(dt.consume_name)] = images[cleanName(dt.consume_name)] ?? dt.gallery_url
                })

                // Newest first, so the same name keeps the latest data
                const uniques = {}
                consumes.forEach(dt => {
                    const name = cleanName(dt.consume_name)
                    if(!uniques[name]){
                        uniques[name] = { ...dt, detail: getSingleData(dt.consume_detail) ?? {}, gallery_url: dt.gallery_url ?? images[name] ?? null }
                    }
                })
                setItems(Object.values(uniques))
            })
            .catch(() => setIsError(true))
            .finally(() => setIsLoaded(true))
    },[token])

    const clean_search = cleanName(search)
    if(clean_search.length < 2){
        return null
    }
    if(!isLoaded){
        return <ComponentLoading type="picks"/>
    }
    if(isError){
        return <p className='past-caption'>Your past consumes could not be loaded. You can still fill the form yourself.</p>
    }

    const results = items
        .map(item => ({ item, score: getScore(cleanName(item.consume_name), clean_search) }))
        .filter(dt => dt.score >= 0.5)
        .sort((a, b) => b.score - a.score)
        .slice(0, max_result)

    if(results.length === 0){
        return <p className='past-caption'>Nothing similar in your history, this one is new.</p>
    }

    return (
        <div id='past-consume-holder'>
            <p className='past-caption'>You had something similar. Pick one to use its data.</p>
            <div className='past-grid'>
                {
                    results.map(({ item }) => (
                        <button type='button' className='past-box' key={item.id ?? item.slug_name} onClick={() => onpick(item)} title={`Use ${item.consume_name}`}>
                            {
                                item.gallery_url ?
                                    <img src={item.gallery_url} alt=''/>
                                :
                                    <span className='past-icon'><FontAwesomeIcon icon={type_icon[item.consume_type] ?? faBowlRice}/></span>
                            }
                            <span className='past-body'>
                                <b>{item.consume_name}</b>
                                <span>{item.detail.main_ing}</span>
                                <span className='past-chips'>
                                    <span className='level-chip is-warning'>{item.detail.calorie} Cal</span>
                                    <span className='level-chip'>{item.consume_type}</span>
                                </span>
                            </span>
                        </button>
                    ))
                }
            </div>
        </div>
    )
}

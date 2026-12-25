"use client"
import React, { useCallback } from 'react'
import { useRef, useState, useEffect } from "react"
import { getCleanTitleFromCtx, convertDatetime } from '../../../modules/helpers/converter'

import { getLocal, storeLocal } from '../../../modules/storages/local'
import FilterConsumeCal from './filter_consume_cal'
import FilterConsumeLimit from './filter_consume_limit'
import FilterConsumeTag from './filter_consume_tag'
import FilterConsumeType from './filter_consume_type'
import FilterIsFavoriteConsume from './filter_is_favorite'
import FilterOrderConsume from './filter_order_consume'
import ComponentContainerConsume from '../../../organisms/container_consume'
import ComponentTextMessageNoData from '../../../atoms/text_message_no_data'
import ComponentAlertBox from '../../../molecules/alert_box'
import ComponentLoading from '../../../atoms/loading'

export default function GetAllConsumePagination({ctx}) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [items, setItems] = useState([])
    const token = getLocal("token_key")

    //Default config
    const keyOrder = getLocal("Table_order_"+ctx)
    const keyFav = getLocal("Table_filter_favorite_"+ctx)
    const keyType = getLocal("Table_filter_type_"+ctx)
    const keyLimit = getLocal("Table_limit_"+ctx)
    const keyPage = getLocal("Table_page_"+ctx)
    const keyCalorie = getLocal("Table_filter_max_min_cal")
    const [isFetching, setIsFetching] = useState(false)
    const lastRequest = useRef(0)
    const [consumeMaxPage,setConsumeMaxPage] = useState(1)
    const [consumeCurrPage,setConsumeCurrPage] = useState(1)

    const fetchConsume = useCallback(() => {
        if(keyOrder === null){
            storeLocal("Table_order_"+ctx,"DESC")
        }
        if(keyFav === null){
            storeLocal("Table_filter_favorite_"+ctx,"all")
        }
        if(keyType === null){
            storeLocal("Table_filter_type_"+ctx,"all")
        }
        if(keyLimit === null){
            storeLocal("Table_limit_"+ctx,"10")
        }
        if(keyCalorie === null){
            storeLocal("Table_filter_max_min_cal","all")
        }
        if(keyPage === null){
            storeLocal("Table_page_"+ctx,"1")
        }

        // Filters can fire again before the first answer, only the last one counts
        const request = ++lastRequest.current
        setIsFetching(true)

        fetch(`${process.env.GATSBY_API_URL}/api/v1/consume/limit/${keyLimit}/order/${keyOrder}/favorite/${keyFav}/type/${keyType}/provide/all/calorie/${keyCalorie}?page=${keyPage}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json())
            .then(
            (result) => {
                if(request !== lastRequest.current) return
                setIsFetching(false)
                setIsLoaded(true)
                if(result.data != null){
                    setItems(result.data.data)
                    setConsumeCurrPage(result.data.current_page)
                    setConsumeMaxPage(result.data.last_page)
                }        
            },
            (error) => {
                if(request !== lastRequest.current) return
                setIsFetching(false)
                if(getLocal(ctx + "_sess") !== null){
                    setIsLoaded(true)
                    setItems(JSON.parse(getLocal(ctx + "_sess")))
                } else {
                    setIsLoaded(true)
                    setError(error)
                }
            }
        )
    },[ctx, keyCalorie, keyFav, keyLimit, keyOrder, keyPage, token, keyType])

    useEffect(() => {
        fetchConsume()
    }, [
        fetchConsume,
        getLocal("Table_order_all_consume"),
        getLocal("Table_filter_favorite_" + ctx),
        getLocal("Table_filter_type_" + ctx),
        getLocal("Table_limit_" + ctx),
        getLocal("Table_filter_max_min_cal"),
        getLocal("Table_page_" + ctx)
    ]);

    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context={getCleanTitleFromCtx(ctx)}/>
    } else if (!isLoaded) {
        return (
            <ComponentLoading type="history"/>
        )
    } else {
        // The api sorts by date, so the items of one day are already next to each other
        const days = []
        items.forEach(elmt => {
            const date = convertDatetime(elmt.consume_at ?? elmt.created_at, 'calendar').slice(0, 10)
            const last = days[days.length - 1]

            if(last && last.date === date){
                last.items.push(elmt)
            } else {
                days.push({ date: date, items: [elmt] })
            }
        })

        return (
            <div>
                <div className='filter-bar'>
                    <FilterOrderConsume onchange={fetchConsume}/>
                    <FilterIsFavoriteConsume onchange={fetchConsume}/>
                    <FilterConsumeType onchange={fetchConsume}/>
                    <FilterConsumeLimit onchange={fetchConsume}/>
                    <FilterConsumeCal ctx="max_min_cal" onchange={fetchConsume}/>
                    <FilterConsumeTag ctx="consume_tag" onchange={fetchConsume}/>
                </div>
                <div id='consume-holder'>
                    {
                        isFetching ?
                            <ComponentLoading type="consumes"/>
                        : items.length > 0 ?
                            days.map((day, idx) => (
                                <section key={`${day.date}_${idx}`}>
                                    <h2 className='consume-day'>
                                        {new Date(`${day.date}T00:00`).toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                        <span>{day.items.length} {day.items.length > 1 ? 'items' : 'item'}</span>
                                    </h2>
                                    <div className='consume-grid'>
                                        {day.items.map(elmt => <ComponentContainerConsume key={elmt.id ?? elmt.slug_name} items={elmt} type="header"/>)}
                                    </div>
                                </section>
                            ))
                        :
                            <ComponentTextMessageNoData is_with_image={true} url={'/icons/Consume.png'} message="No Consume Found"/>
                    }
                </div>
                {
                    items && consumeMaxPage > 0 &&
                        <div className='d-flex flex-wrap mt-4'>
                            {
                                Array.from({ length: consumeMaxPage }, (v, i) => (
                                    <button key={'page_'+i} onClick={() => fetchConsume(i+1)} className={consumeCurrPage === i+1 ? 'btn btn-page active':'btn btn-page'}>{i+1}</button>
                                ))
                            }
                        </div>
                }
            </div>
        )
    }
}
  
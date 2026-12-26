"use client"
import React, { useCallback } from 'react'
import { useState, useEffect } from "react"
import Axios from 'axios'
import Swal from 'sweetalert2'

// Modules
import { getCleanTitleFromCtx } from '../../../modules/helpers/converter'
import { getLocal, storeLocal } from '../../../modules/storages/local'

// Components
import { getAllDay } from '../../../modules/helpers/generator'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCalendar, faHeart, faPlus, faXmark} from "@fortawesome/free-solid-svg-icons"
import { add_firestore } from '../../../modules/firebase/command'
import GetSchedule from './get_schedule'
import ComponentTextIcon from '../../../atoms/text_icon'
import ComponentContainerConsume from '../../../organisms/container_consume'
import ComponentTextMessageNoData from '../../../atoms/text_message_no_data'
import ComponentAlertBox from '../../../molecules/alert_box'
import ComponentLoading from '../../../atoms/loading'

const categories = ['Breakfast','Lunch','Dinner']

export default function GetMySchedule(props) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [items, setItems] = useState([])
    const [itemsConsume, setItemsConsume] = useState([])
    const [isConsumeLoading, setIsConsumeLoading] = useState(false)
    const token = getLocal("token_key")
    const days = getAllDay()
    const today = new Date()
    const [selectedConsume, setSelectedConsume] = useState([])
    const [totalCalories, setTotalCalories] = useState(0)
    const [totalPrice, setTotalPrice] = useState(0)
    const [reloadSchedule, setReloadSchedule] = useState(null)
    const [availableConsumeMaxPage,setAvailableConsumeMaxPage] = useState(1)
    const [availableConsumeCurrPage,setAvailableConsumeCurrPage] = useState(1)

    // Form
    const [scheduleDay, setScheduleDay] = useState("")
    const [scheduleCategory, setScheduleCategory] = useState("")
    const [scheduleTime, setScheduleTime] = useState("")

    const fetchSchedule = useCallback(() => {
        fetch(`${process.env.GATSBY_API_URL}/api/v1/schedule`, {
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
    }, [token, props.ctx])

    useEffect(() => {
        fetchSchedule()
    },[fetchSchedule])

    function getAvailableConsume(keyPage){
        setIsConsumeLoading(true)
        //Default config
        if(keyPage === null){
            keyPage = 1
        }
        const keyOrder = getLocal("Table_order_"+props.ctx)
        const keyFav = getLocal("Table_filter_favorite_"+props.ctx)
        const keyType = getLocal("Table_filter_type_"+props.ctx)
        const keyLimit = getLocal("Table_limit_"+props.ctx)
        const keyCalorie = getLocal("Table_filter_max_min_cal")

        if(keyOrder === null){
            storeLocal("Table_order_"+props.ctx,"ASC")
        }
        if(keyFav === null){
            storeLocal("Table_filter_favorite_"+props.ctx,"all")
        }
        if(keyType === null){
            storeLocal("Table_filter_type_"+props.ctx,"all")
        }
        if(keyLimit === null){
            storeLocal("Table_limit_"+props.ctx,"10")
        }
        if(keyCalorie === null){
            storeLocal("Table_filter_max_min_cal","all")
        }

        fetch(`${process.env.GATSBY_API_URL}/api/v1/consume/limit/${keyLimit}/order/${keyOrder}/favorite/${keyFav}/type/${keyType}/provide/all/calorie/${keyCalorie}?page=${keyPage}`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json())
            .then(
            (result) => {
                setIsLoaded(true)
                if(result.data != null){
                    setItemsConsume(result.data.data)
                    setAvailableConsumeCurrPage(result.data.current_page)
                    setAvailableConsumeMaxPage(result.data.last_page)
                }        
            },
            (error) => {
                if(getLocal(props.ctx + "_sess") !== null){
                    setIsLoaded(true)
                    setItemsConsume(JSON.parse(getLocal(props.ctx + "_sess")))
                } else {
                    setIsLoaded(true)
                    setError(error)
                }
            }
        )
        .finally(() => setIsConsumeLoading(false))
    }

    // One meal time can have more than one consume
    const getMeal = (day, category) => (items ?? []).filter(item => item['day'] === day && item['time'] === category).map(item => item['schedule_consume']).join(', ')

    const getPlanText = () => {
        const total = days.reduce((sum, dy) => sum + categories.filter(category => getMeal(dy.slice(0, 3), category)).length, 0)
        return `${total} of ${days.length * categories.length} meals planned. Tap one to change it.`
    }

    const handleButtonClick = (day, category, consume) => {
        setScheduleDay(day)
        setScheduleCategory(category)
        setReloadSchedule(!reloadSchedule)
        if(category === "Breakfast"){
            setScheduleTime("07:00")
        } else if(category === "Lunch"){
            setScheduleTime("12:00")
        } else if(category === "Dinner"){
            setScheduleTime("19:00")
        }
        getAvailableConsume()
    };

    const removeConsume = (slug) => {
        setSelectedConsume(selectedConsume.filter(el => el.props.value.consume.slug_name !== slug));
    }

    const selectConsume = (elmt) => {
        const tagExists = selectedConsume.some(el => el.props.value.consume.slug_name === elmt.slug_name);
        if (!tagExists) {
            const newConsume = (
                <div className='text-start' value={{ consume: elmt }} key={elmt.slug_name}>
                    <button className='consume-box p-3' onClick={() => removeConsume(elmt.slug_name)}>
                        <div className='d-flex justify-content-between mb-1'>
                            <div>
                                {elmt.is_favorite === 1 && <FontAwesomeIcon icon={faHeart} className='me-2 text-danger' size='lg' title='Favorite' />}
                                <ComponentTextIcon text_type={elmt['consume_type']} body={elmt['consume_name']}/>
                            </div>
                        </div>
                        <div className='d-inline'>
                            <span className='btn btn-success rounded-pill px-3 py-1 me-1 mb-1' style={{ fontSize: "var(--textMD)" }}>
                                {elmt['consume_detail'][0]['provide']}
                            </span>
                            <span className='btn btn-warning rounded-pill px-3 py-1 me-1 mb-1' style={{ fontSize: "var(--textMD)" }}>
                                {elmt['consume_detail'][0]['calorie']} Cal
                            </span>
                            <span className='btn btn-danger rounded-pill px-3 py-1' style={{ fontSize: "var(--textMD)" }}>
                                {elmt['consume_detail'][0]['main_ing']}
                            </span>
                        </div>
                    </button>
                </div>
            );
            setSelectedConsume([...selectedConsume, newConsume])
            setTotalCalories(totalCalories + parseInt(elmt.consume_detail[0]['calorie']))
            setTotalPrice(totalPrice + parseInt(elmt.payment_price))
        }
    };

    // Services
    const handleSubmit = async (e) => {
        Swal.showLoading()
        const scheduleTimeFull = [{
            day: scheduleDay,
            category: scheduleCategory,
            time: scheduleTime
        }]

        try {
            let data;
            if (selectedConsume.length === 1) {
                data = {
                    consume_id: selectedConsume[0].props.value.consume.id,
                    schedule_consume: selectedConsume[0].props.value.consume.consume_name,
                    consume_type: selectedConsume[0].props.value.consume.consume_type,
                    consume_detail: selectedConsume[0].props.value.consume.consume_detail,
                    consume_from: selectedConsume[0].props.value.consume.consume_from,
                    schedule_desc: selectedConsume[0].props.value.consume.consume_comment,
                    schedule_tag: selectedConsume[0].props.value.consume.consume_tag,
                    schedule_time: scheduleTimeFull,
                }
    
                data.firebase_id = await add_firestore(data, 'schedule')
                data.consume_detail = JSON.stringify(data.consume_detail)
                data.schedule_time = JSON.stringify(data.schedule_time)
                data.schedule_tag = JSON.stringify(data.schedule_tag)
            } else {
                data = [];
    
                await Promise.all(selectedConsume.map(async (el) => {
                    let item = {
                        consume_id: el.props.value.consume.id,
                        schedule_consume: el.props.value.consume.consume_name,
                        consume_type: el.props.value.consume.consume_type,
                        consume_detail: el.props.value.consume.consume_detail,
                        consume_from: el.props.value.consume.consume_from,
                        schedule_desc: el.props.value.consume.consume_comment,
                        schedule_tag: el.props.value.consume.consume_tag,
                        schedule_time: scheduleTimeFull,
                    }
    
                    item.firebase_id = await add_firestore(item, 'schedule')
                    item.consume_detail = JSON.stringify(item.consume_detail)
                    item.schedule_time = JSON.stringify(item.schedule_time)
                    item.schedule_tag = JSON.stringify(item.schedule_tag)
                    
                    data.push(item)
                }));
            }
                
            const response = await Axios.post(`${process.env.GATSBY_API_URL}/api/v1/schedule/create`, JSON.stringify(data), {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                }
            })

            Swal.hideLoading()
            if([200, 201].includes(response.status)){
                setSelectedConsume([])
                getAvailableConsume(1)
                fetchSchedule()
                Swal.fire({
                    title: "Success!",
                    text: response.data.message,
                    icon: "success"
                })
            } else {
                Swal.fire({
                    icon: "error",
                    title: "Oops...",
                    text: response.data.message,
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

    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context={getCleanTitleFromCtx(props.ctx)}/>
    } else if (!isLoaded) {
        return (
            <ComponentLoading type="table"/>
        )
    } else {
        return (
            <section className='page-panel plan-panel'>
                <div className='card-head'>
                    <div>
                        <h2 className='card-title'>Weekly Schedule</h2>
                        <p className='card-caption'>{getPlanText()}</p>
                    </div>
                </div>
                <table className='plan-table'>
                    <thead>
                        <tr>
                            <th scope='col'><span className='visually-hidden'>Day</span></th>
                            {categories.map(category => <th scope='col' key={category}><img src={`/icons/${category}.png`} alt=''/> {category}</th>)}
                        </tr>
                    </thead>
                    <tbody>
                        {
                            days.map((dy, idx) => {
                                const day = dy.slice(0, 3)
                                const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + idx)

                                return (
                                    <tr key={dy} className={idx === 0 ? 'is-today' : ''}>
                                        <th scope='row'>
                                            <span aria-hidden='true'>{day}</span>
                                            <b aria-hidden='true'>{date.getDate()}</b>
                                            <span className='visually-hidden'>{dy}{idx === 0 && ', today'}</span>
                                        </th>
                                        {
                                            categories.map(category => {
                                                const meal = getMeal(day, category)

                                                return (
                                                    <td key={category}>
                                                        <button className={meal ? 'plan-cell is-planned' : 'plan-cell'} data-bs-toggle='modal' data-bs-target='#scheduleTableEdit' title={meal || undefined}
                                                            aria-label={meal ? `${meal}, ${category} on ${dy}. Change it` : `Plan ${category} on ${dy}`} onClick={() => handleButtonClick(day, category, meal || null)}>
                                                            {meal ? <span>{meal}</span> : <FontAwesomeIcon icon={faPlus}/>}
                                                        </button>
                                                    </td>
                                                )
                                            })
                                        }
                                    </tr>
                                )
                            })
                        }
                    </tbody>
                </table>
                <div className="modal fade" id={"scheduleTableEdit"} tabIndex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
                    <div className="modal-dialog modal-xl">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title" id="exampleModalLabel">Edit Schedule</h5>
                                <button type="button" className="btn_close_modal" data-bs-dismiss="modal" aria-label="Close"><FontAwesomeIcon icon={faXmark}/></button>
                            </div>
                            <div className="modal-body text-center p-4">
                                <div className='row'>
                                    <div className='col-lg-4 col-md-5'>
                                        <h5 className='text-start'>Schedule</h5>
                                        <div className="form-floating">
                                            <input type="text" className="form-control" id="floatingInput" defaultValue={scheduleDay} disabled></input>
                                            <label htmlFor="floatingInput">Day</label>
                                        </div>
                                        <div className="form-floating mt-3">
                                            <input type="text" className="form-control" id="floatingInput" defaultValue={scheduleCategory} disabled></input>
                                            <label htmlFor="floatingInput">Category</label>
                                        </div>
                                        <div className="form-floating mt-3">
                                            <input type="time" className="form-control" id="floatingInput" value={scheduleTime} onChange={(e) => setScheduleTime(e.target.value)}></input>
                                            <label htmlFor="floatingInput">Time</label>
                                        </div>
                                        {
                                            selectedConsume.length > 0 ?
                                            <div className='mt-3 text-start'>
                                                <h5>Selected Consume</h5>
                                                {selectedConsume}
                                                <div className='d-flex justify-content-between pt-3' style={{borderTop:"2px solid var(--primaryColor)"}}>
                                                    <h6 className='text-primary'>+ Total Calorie</h6>
                                                    <h6 className='text-primary'>{totalCalories} Cal</h6>
                                                </div>
                                                <div className='d-flex justify-content-between'>
                                                    <h6 className='text-primary'>+ Total Price</h6>
                                                    <h6 className='text-primary'>Rp. {totalPrice}</h6>
                                                </div>
                                                <button className='btn btn-primary mt-3 w-100' onClick={handleSubmit}><FontAwesomeIcon icon={faCalendar}/> Create Schedule</button>
                                            </div> 
                                            : 
                                            <h5 className='mt-3 text-start'>No Consume Selected</h5>
                                        }
                                    </div>
                                    <div className='col-lg-8 col-md-7'>
                                        {
                                            scheduleDay && scheduleCategory ? 
                                                <GetSchedule key={reloadSchedule} ctx='get_schedule' day={scheduleDay} category={scheduleCategory}/>
                                            : <></>
                                        }
                                        <h5 className='text-start'>Available Consume</h5>
                                        {
                                            isConsumeLoading ?
                                                <ComponentLoading type="picks"/>
                                            : itemsConsume.length > 0 ?
                                                <>
                                                    <div className='row'>
                                                    {
                                                        itemsConsume.map((elmt, idx) => {
                                                            return (
                                                                <div className='col-xl-6 text-start' key={`available_consume_${idx}`}>
                                                                    <ComponentContainerConsume type='mini' items={elmt} func={(e)=>selectConsume(elmt)}/>
                                                                </div>
                                                            )
                                                        })
                                                    }
                                                    </div>
                                                    {
                                                        availableConsumeMaxPage > 0 &&
                                                            <div className='d-flex justify-content-start'>
                                                                {
                                                                    Array.from({ length: availableConsumeMaxPage }, (v, i) => (
                                                                        <button key={'page_ava_consume'+i} onClick={() => getAvailableConsume(i+1)} className={availableConsumeCurrPage === i+1 ? 'btn btn-page active':'btn btn-page'}>{i+1}</button>
                                                                    ))
                                                                }
                                                            </div>
                                                    }
                                                </>
                                            :
                                                <ComponentTextMessageNoData is_with_image={true} url={'/icons/Consume.png'} message="No Consume Found"/>
                                        }
                                        <div className='d-flex justify-content-between w-100 mt-3'>
                                            <h5 className='text-start'>Selected Consume</h5>
                                            <button className='btn btn-light'><FontAwesomeIcon icon={faPlus}/> Add Custom Consume</button>
                                        </div>
                                        <h5 className='text-start mt-3'>Total Calorie For This Day</h5>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        )
    }
}

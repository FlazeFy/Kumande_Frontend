"use client"
import { faCalculator, faClockRotateLeft, faPaperPlane, faPlus, faTrash, faXmark } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React, { useCallback } from 'react'
import { useState, useEffect } from "react"
import { getLocal } from '../../../../modules/storages/local'
import Swal from 'sweetalert2'
import { convertDatetime, getCleanTitleFromCtx } from '../../../../modules/helpers/converter'
import { add_firestore } from '../../../../modules/firebase/command'
import Axios from 'axios'
import $ from 'jquery'
import { input_metrics } from '../../../../modules/body/metric'
import { getDayPhase, toDate } from '../../../../modules/helpers/haid'
import { getLocalDay } from '../../../../modules/helpers/date'
import { body_test_modal } from './post_body_info'
import ComponentPhaseChip from '../../../../atoms/phase_chip'
import ComponentBodyBoxDashboard from '../../../../organisms/container_body_info'
import ComponentAlertBox from '../../../../molecules/alert_box'
import ComponentLoading from '../../../../atoms/loading'

// Older data has a zero for a metric that was not measured
const isFilled = (val) => Number(val ?? 0) !== 0

export default function GetManageBody({ctx, haid_summary, onchange}) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const token = getLocal("token_key")
    const [itemsBodyInfo, setItemsBodyInfo] = useState(null)
    const [itemsCalorie, setItemsCalorie] = useState(null)
    const [itemsDashboard, setItemsDashboard] = useState(null)
    
    // Toogle
    const [showInputCalRow, setShowInputCalRow] = useState(false)
    const [showChecboxBodyInfo, setShowChecboxBodyInfo] = useState(false)
    const [showChecboxCal, setShowChecboxCal] = useState(false)

    // Calorie form
    const [weight, setWeight] = useState(null)
    const [height, setHeight] = useState(null)
    const [calorie, setCalorie] = useState(null)

    const fetchManageBody = useCallback(() => {
        fetch(`${process.env.GATSBY_API_URL}/api/v1/user/my_body_history`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json())
            .then(
            (result) => {
                setIsLoaded(true)
                setItemsBodyInfo(result.data?.body_info ?? []) 
                setItemsCalorie(result.data?.calorie ?? []) 
                setItemsDashboard(result.data?.dashboard ?? result.data?.max_min_body_info ?? {})
            },
            (error) => {
                setError(error)
                Swal.fire({
                    title: 'Error!',
                    text: 'Something wrong happen. Call the Admin!',
                    icon: 'error',
                })  
            }
        )
    }, [token])

    useEffect(() => {
        fetchManageBody()
    }, [fetchManageBody]);

    // Add
    const handleAddNewCalClick = () => {
        setShowInputCalRow(true)
    };

    // Cancel
    const closeManageBodyModal = () => {
        setShowInputCalRow(false)
    }
    const cancelAddCal = () => {
        setShowInputCalRow(false)
    }
    const cancelDeleteBodyInfo = () => {
        setShowChecboxBodyInfo(false)
    }
    const cancelDeleteCal = () => {
        setShowChecboxCal(false)
    }

    // Services
    const handleSubmitCal = async (e) => {
        try {
            let data = {
                type: 'calorie',
                weight: weight,
                height: height,
                result: calorie,
            }

            data.firebase_id = await add_firestore(data, 'body_info')     

            const response = await Axios.post(`${process.env.GATSBY_API_URL}/api/v1/count/calorie`, data, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            // The API answers 201, and Axios throws on every error
            if(response.status < 300){
                setShowInputCalRow(false)
                Swal.fire({
                    title: 'Success!',
                    text: 'Body data saved',
                    icon: 'success',
                })  
                fetchManageBody()
                onchange()
            }
        } catch (error) {
            Swal.fire({
                title: 'Error!',
                text: 'Something wrong happen. Call the Admin!',
                icon: 'error',
            })  
        }
    }

    const handleToogleDelete = async (type) => {
        if(type === 'calorie'){
            try {
                if(!showChecboxCal){
                    setShowChecboxCal(true)
                } else {
                    let id = ''
                    $('.check-delete-calorie').each(function(idx, el){
                        if(el.checked){
                            id += `${el.value},`
                        }
                    })

                    const response = await Axios.delete(`${process.env.GATSBY_API_URL}/api/v1/count/calorie/${id}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    })
                    if(response.status !== 200){
                        Swal.fire({
                            title: 'Error!',
                            text: 'Something wrong happen. Call the Admin!',
                            icon: 'error',
                        })  
                    } else {
                        setShowChecboxCal(false)
                        Swal.fire({
                            title: 'Success!',
                            text: response.data.message,
                            icon: 'success',
                        })  
                        fetchManageBody()
                        onchange()
                    }
                }
            } catch (error) {
                Swal.fire({
                    title: 'Error!',
                    text: 'Something wrong happen. Call the Admin!',
                    icon: 'error',
                })  
            }
        } else if(type === 'body_info'){
            try {
                if(!showChecboxBodyInfo){
                    setShowChecboxBodyInfo(true)
                } else {
                    let id = ''
                    $('.check-delete-body_info').each(function(idx, el){
                        if(el.checked){
                            id += `${el.value},`
                        }
                    })

                    const response = await Axios.delete(`${process.env.GATSBY_API_URL}/api/v1/user/body_info/delete/${id}`, {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    })
                    if(response.status !== 200){
                        Swal.fire({
                            title: 'Error!',
                            text: 'Something wrong happen. Call the Admin!',
                            icon: 'error',
                        })  
                    } else {
                        setShowChecboxBodyInfo(false)
                        Swal.fire({
                            title: 'Success!',
                            text: response.data.message,
                            icon: 'success',
                        })  
                        fetchManageBody()
                        onchange()
                    }
                }
            } catch (error) {
                Swal.fire({
                    title: 'Error!',
                    text: 'Something wrong happen. Call the Admin!',
                    icon: 'error',
                })  
            }
        }
    }

    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context={getCleanTitleFromCtx(ctx)}/>
    } else if (!isLoaded) {
        return (
            <ComponentLoading type="button"/>
        )
    } else {
        // Every test only has some of the metrics, so a metric without any number has no column
        const columns = input_metrics.filter(({ key }) => itemsBodyInfo.some(dt => isFilled(dt[key])))
        const total_column = Math.max(columns.length, 1) + (haid_summary ? 1 : 0)

        return (
            <>
                <button className='btn btn-primary' onClick={fetchManageBody}
                    data-bs-toggle="modal" data-bs-target={"#manageBodyModal"}>
                    <FontAwesomeIcon icon={faClockRotateLeft}/> See History
                </button>
                <div className="modal fade" id={"manageBodyModal"} aria-labelledby="exampleModalLabel" aria-hidden="true">
                    <div className="modal-dialog modal-xl">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title" id="exampleModalLabel">My Body Data History</h5>
                                <button type="button" className="btn_close_modal" data-bs-dismiss="modal" onClick={closeManageBodyModal} aria-label="Close"><FontAwesomeIcon icon={faXmark}/></button>
                            </div>
                            <div className="modal-body text-center p-4">
                                <div className='row'>
                                    <div className='col-lg-3 mx-auto'>
                                        <ComponentBodyBoxDashboard target={"blood_glucose"} item={itemsDashboard}/>
                                    </div>
                                    <div className='col-lg-3 mx-auto'>
                                        <ComponentBodyBoxDashboard target={"gout"} item={itemsDashboard}/>
                                    </div>
                                    <div className='col-lg-3 mx-auto'>
                                        <ComponentBodyBoxDashboard target={"cholesterol"} item={itemsDashboard}/>
                                    </div>
                                    <div className='col-lg-3 mx-auto'>
                                        <ComponentBodyBoxDashboard target={"weight"} item={itemsDashboard}/>
                                    </div>
                                    <div className='col-lg-3 mx-auto'>
                                        <ComponentBodyBoxDashboard target={"height"} item={itemsDashboard}/>
                                    </div>
                                </div>
                                <hr></hr>
                                <div className='row'>
                                    <div className='col-lg-7 col-md-6 col-sm-12'>
                                        <div className="table-scroll"><table className="table table-click">
                                            <thead>
                                                <tr>
                                                    <th scope="col">
                                                        {
                                                            !showChecboxBodyInfo ?
                                                                'Tested On'
                                                            :
                                                                'To Deleted'
                                                        }
                                                    </th>
                                                    {haid_summary && <th scope="col">Haid Phase</th>}
                                                    {columns.map(dt => <th scope="col" key={dt.key}>{dt.name}</th>)}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {
                                                    itemsBodyInfo.map((dt, idx)=>{
                                                        const day = getLocalDay(dt.test_date ?? dt.created_at)
                                                        const phase = haid_summary && getDayPhase(haid_summary, day)

                                                        return (
                                                            <tr key={`tbody_body_data_${idx}`}>
                                                                <td>
                                                                    {
                                                                        !showChecboxBodyInfo ?
                                                                            toDate(day)
                                                                        : 
                                                                            <input className="form-check-input check-delete-body_info" type="checkbox" value={dt.id}></input>
                                                                    }
                                                                </td>
                                                                {haid_summary && <td>{phase ? <ComponentPhaseChip phase={phase}/> : '-'}</td>}
                                                                {columns.map(({ key, unit }) => <td key={key}>{isFilled(dt[key]) ? `${dt[key]} ${unit}` : '-'}</td>)}
                                                            </tr>
                                                        )
                                                    })
                                                }
                                                {
                                                    !showChecboxBodyInfo ?
                                                        <tr>
                                                            <td>
                                                                <button className='btn btn-danger w-100' onClick={(e) => handleToogleDelete('body_info')}><FontAwesomeIcon icon={faTrash}/> Delete</button>
                                                            </td>
                                                            <td colSpan={total_column}>
                                                                <button className='btn btn-success w-100' data-bs-toggle="modal" data-bs-target={`#${body_test_modal}`}><FontAwesomeIcon icon={faPlus}/> Add New Test</button>
                                                            </td>
                                                        </tr>
                                                    :
                                                        <tr>
                                                            <td colSpan={1}>
                                                                <button className='btn btn-danger w-100' onClick={cancelDeleteBodyInfo}><FontAwesomeIcon icon={faXmark}/> Cancel</button>
                                                            </td>
                                                            <td colSpan={total_column}>
                                                                <button className='btn btn-danger w-100' onClick={(e) => handleToogleDelete('body_info')}><FontAwesomeIcon icon={faTrash}/> Delete</button>
                                                            </td>
                                                        </tr>
                                                    
                                                }
                                            </tbody>
                                        </table></div>
                                    </div>
                                    <div className='col-lg-5 col-md-6 col-sm-12'>
                                        <div className="table-scroll"><table className="table table-click">
                                            <thead>
                                                <tr>
                                                    <th scope="col">
                                                        {
                                                            !showChecboxCal ?
                                                                'Tested On'
                                                            :
                                                                'To Deleted'
                                                        }
                                                    </th>
                                                    <th scope="col">Weight</th>
                                                    <th scope="col">Height</th>
                                                    <th scope="col">Calorie</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {
                                                    itemsCalorie.map((dt, idx)=>{
                                                        return (
                                                            <tr key={`tbody_calorie_${idx}`}>
                                                                <td>
                                                                    {
                                                                        !showChecboxCal ?
                                                                            convertDatetime(dt.created_at,'datetime')
                                                                        : 
                                                                            <input className="form-check-input check-delete-calorie" type="checkbox" value={dt.id}></input>
                                                                    }
                                                                </td>
                                                                <td>{dt.weight} Kg</td>
                                                                <td>{dt.height} Cm</td>
                                                                <td>{dt.result} Cal</td>
                                                            </tr>
                                                        )
                                                    })
                                                }
                                                {
                                                    showInputCalRow && (
                                                        <tr className='tr-form'>
                                                            <td><button className='btn btn-success w-100'><FontAwesomeIcon icon={faCalculator}/> Calorie</button></td>
                                                            <td><input aria-label='Weight' type="text" className="form-control" onChange={(e)=>setWeight(e.target.value)}/></td>
                                                            <td><input aria-label='Height' type="number" className="form-control" onChange={(e)=>setHeight(e.target.value)}/></td>
                                                            <td><input aria-label='Calorie' type="number" className="form-control" onChange={(e)=>setCalorie(e.target.value)}/></td>
                                                        </tr>
                                                    )
                                                }
                                                {
                                                    !showChecboxCal ?
                                                        !showInputCalRow ? 
                                                            <tr>
                                                                <td colSpan={1}>
                                                                    <button className='btn btn-danger w-100' onClick={(e) => handleToogleDelete('calorie')}><FontAwesomeIcon icon={faTrash}/> Delete</button>
                                                                </td>
                                                                <td colSpan={3}>
                                                                    <button className='btn btn-success w-100' onClick={handleAddNewCalClick}><FontAwesomeIcon icon={faPlus}/> Add New Data</button>
                                                                </td>
                                                            </tr>
                                                        :
                                                            <tr>
                                                                <td colSpan={1}>
                                                                    <button className='btn btn-danger w-100' onClick={cancelAddCal}><FontAwesomeIcon icon={faXmark}/> Cancel</button>
                                                                </td>
                                                                <td colSpan={3}>
                                                                    <button className='btn btn-success w-100' onClick={handleSubmitCal}><FontAwesomeIcon icon={faPaperPlane}/> Submit</button>
                                                                </td>
                                                            </tr>
                                                    :
                                                        <tr>
                                                            <td colSpan={1}>
                                                                <button className='btn btn-danger w-100' onClick={cancelDeleteCal}><FontAwesomeIcon icon={faXmark}/> Cancel</button>
                                                            </td>
                                                            <td colSpan={4}>
                                                                <button className='btn btn-danger w-100' onClick={(e) => handleToogleDelete('calorie')}><FontAwesomeIcon icon={faTrash}/> Delete</button>
                                                            </td>
                                                        </tr>
                                                }
                                            </tbody>
                                        </table></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </>
        )
    }
}
  
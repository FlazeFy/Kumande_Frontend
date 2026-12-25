import { faChartSimple, faEdit } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React, { useCallback, useRef } from 'react'
import { useState, useEffect } from "react"
import Swal from 'sweetalert2'
import ComponentTextMessageNoData from '../../../atoms/text_message_no_data'

// Component
import { getCleanTitleFromCtx, getListData } from '../../../modules/helpers/converter'

// Modules
import { getLocal } from '../../../modules/storages/local'
import ComponentAlertBox from '../../../molecules/alert_box'
import GetAnalyzeTag from './get_analyze_tag'
import PostTag from './post_tag'
import ComponentLoading from '../../../atoms/loading'

export default function GetMyTag({ctx}) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [items, setItems] = useState([])
    const token = getLocal("token_key")

    const [analyzeTagData, setAnalyzeTagData] = useState(null)

    // Ref
    const analyzeTagDataRef = useRef(null)

    const handleAnalyzeTagData = (dt) => {
        setAnalyzeTagData(dt)
    }

    const fetchTag = useCallback(() => {
        fetch(`${process.env.GATSBY_API_URL}/api/v1/tag/my`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => {
            return res.json().then(result => ({ status: res.status, result: result }))
        })
        .then(({ status, result }) => {
            setIsLoaded(true)
            if(status === 200){ 
                setItems(getListData(result.data))
            } else {
                setItems(null)

                if(status !== 404){
                    Swal.fire({
                        title: 'Error!',
                        text: 'Something wrong happen. Call the Admin!',
                        icon: 'error',
                    }) 
                }
            }
        })
        .catch(error => {                
            if(getLocal(ctx + "_sess") !== null){
                setIsLoaded(true)
                setItems(JSON.parse(getLocal(ctx + "_sess")))
            } else {
                setIsLoaded(true)
                setError(error)
            }
        })
    }, [token, ctx])

    useEffect(() => {
        fetchTag()
    },[fetchTag])

    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context={getCleanTitleFromCtx(ctx)}/>
    } else if (!isLoaded) {
        return (
            <ComponentLoading type="table"/>
        )
    } else {
        return (
            <div className='container p-3 table-scroll'> 
                <table className="table table-bordered table-click">
                    <thead>
                        <tr>
                            <th scope="col">Tag Name</th>
                            <th scope="col">Total Used</th>
                            <th scope="col">Analyze</th>
                            <th scope="col">Manage</th>
                        </tr>
                    </thead>
                    <tbody>
                        {
                            items ?
                                items.map((dt, idx) => {
                                    return (
                                        <tr key={idx}>
                                            <td>{dt.tag_name}</td>
                                            <td>{dt.total_used}</td>
                                            <td><button aria-label="Analyze Chart" className='btn btn-success' data-bs-toggle="modal" data-bs-target="#analyze_tag" onClick={(e) => handleAnalyzeTagData(dt)}><FontAwesomeIcon icon={faChartSimple}/></button></td>
                                            <td><button aria-label="Edit" className='btn btn-warning'><FontAwesomeIcon icon={faEdit}/></button></td>
                                        </tr>
                                    )
                                })
                            :
                                <tr key={1}>
                                    <td colSpan={4}>
                                        <ComponentTextMessageNoData is_with_image={false}  message="No Tag found"/>
                                    </td>
                                </tr>
                        }
                        <PostTag fetchTag={fetchTag}/>
                    </tbody>
                </table>
                {items && <GetAnalyzeTag dt={analyzeTagData} ref={analyzeTagDataRef}/>}

            </div>
        )
    }
}
  
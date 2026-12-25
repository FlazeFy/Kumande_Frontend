import React, { useEffect, useState } from 'react'
import ComponentTextMessageNoData from '../../../atoms/text_message_no_data'
import { getCleanTitleFromCtx, getListData } from '../../../modules/helpers/converter'
import { getLocal, storeLocal } from '../../../modules/storages/local'
import ComponentAlertBox from '../../../molecules/alert_box'
import ComponentLoading from '../../../atoms/loading'

export default function FilterConsumeTag(props) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [items, setItems] = useState([])
    let tags = []
    const token = getLocal("token_key")

    useEffect(() => {
        fetchTag()
    },[])

    const fetchTag = () => {
        fetch(`${process.env.GATSBY_API_URL}/api/v1/tag`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json())
            .then(
            (result) => {
                setIsLoaded(true)
                if(result.data != null){
                    setItems(getListData(result.data) ?? [])
                } 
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
    }

    const handleCheckboxChange = (event) => {
        const { checked, value } = event.target
        const tagValue = JSON.parse(value)
        if (checked) {
            tags.push(tagValue)
        } else {
            tags = tags.filter((item) => item.tag_slug !== tagValue.tag_slug)
        }
    }

    const applyFilter = () => {
        storeLocal("Table_filter_"+props.ctx, tags)
        props.onchange()
    }

    const resetFilter = () => {
        localStorage.removeItem("Table_filter_"+props.ctx)
        props.onchange()
    }
  
    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context={getCleanTitleFromCtx(props.ctx)}/>
    } else if (!isLoaded) {
        return (
            <div className='filter-wide'><ComponentLoading type="field"/></div>
        )
    } else {
        const tagSelected = JSON.parse(getLocal("Table_filter_"+props.ctx))
        return (
            <>
                <div className='filter-wide' role="button" tabIndex={0} title="Click to select tag"
                    data-bs-toggle="modal" data-bs-target="#exampleModal">
                        <h6 className='text-secondary'>Tags</h6>
                        <div className='tag-filter-holder'>
                            {
                                tagSelected != null && tagSelected.length > 0 ?
                                    tagSelected.map((element,idx) => {
                                            return (
                                                <a key={`tag_name_${idx}`} href={`/tag/${element.tag_slug}`}>{element.tag_name}</a>
                                            );
                                        })
                                    :
                                        <span className="alert alert-warning">
                                            No tag has been selected
                                        </span>
                            }
                        </div>
                    </div>
                    <div className="modal fade" id="exampleModal" data-bs-backdrop="static" data-bs-keyboard="false" tabIndex="-1" aria-labelledby="exampleModalLabel" aria-hidden="true">
                    <div className="modal-dialog">
                        <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title" id="exampleModalLabel">Tag</h5>
                            <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
                        </div>
                        <div className="modal-body">
                            {
                                items.length > 0 ?
                                    items.map((elmt, idx) => {
                                        let found = false
                                        tagSelected != null && tagSelected.length > 0 ?
                                            tagSelected.map(element => {
                                                if(element.tag_slug === elmt.tag_slug){
                                                    found = true
                                                }
                                                return null
                                            })
                                        :
                                            <></>                                        

                                        return (
                                            <div className="form-check d-inline-block me-2" key={`check_${idx}`}>
                                                <input className="form-check-input tags_element" type="checkbox" defaultChecked={found} onChange={handleCheckboxChange} value={
                                                    JSON.stringify({
                                                        tag_slug:elmt.tag_slug,
                                                        tag_name:elmt.tag_name
                                                    })
                                                }></input>
                                                <label className="form-check-label ms-1" htmlFor="flexCheckDefault">
                                                    {elmt.tag_name}
                                                </label>
                                            </div>
                                        )
                                    })
                                :
                                    <ComponentTextMessageNoData is_with_image={true} url={'/icons/Consume.png'} message="No Tag found"/>
                            }
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-danger" onClick={resetFilter}>Reset All</button>
                            <button type="button" className="btn btn-success" onClick={applyFilter}>Apply Filter</button>
                        </div>
                        </div>
                    </div>
                </div>
            </>
        )
    }
}
  

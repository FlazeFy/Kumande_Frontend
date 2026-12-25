import React, { useEffect, useState } from 'react'
import MultiRangeSlider from "multi-range-slider-react"
import { getLocal, storeLocal } from '../../../modules/storages/local'
import ComponentAlertBox from '../../../molecules/alert_box'
import { getCleanTitleFromCtx } from '../../../modules/helpers/converter'
import ComponentLoading from '../../../atoms/loading'

export default function FilterConsumeCal(props) {
    //Initial variable
    const [error, setError] = useState(null)
    const [isLoaded, setIsLoaded] = useState(false)
    const [minValue, setMinValue] = useState(0)
    const [maxValue, setMaxValue] = useState(1000)
    const [selectMinValue, setSelectMinValue] = useState(0)
    const [selectMaxValue, setSelectMaxValue] = useState(1000)
    const token = getLocal("token_key")
    
    useEffect(() => {
        fetch(`${process.env.GATSBY_API_URL}/api/v1/consume/calorie/maxmin`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json())
            .then(
            (result) => {
                setIsLoaded(true)
                if(result.data != null){
                    setMaxValue(result.data.max_calorie)
                    setMinValue(result.data.min_calorie)

                    if(!(getLocal("Table_filter_"+props.ctx) ?? "").includes("-")){
                        setSelectMaxValue(result.data.max_calorie)
                        setSelectMinValue(result.data.min_calorie)
                    }
                    storeLocal(props.ctx + "_sess", JSON.stringify(result))
                }        
            },
            (error) => {
                if(getLocal(props.ctx + "_sess") !== null){
                    setIsLoaded(true)
                    const temp = JSON.parse(getLocal(props.ctx + "_sess"))
                    setMaxValue(temp.data.max_calorie)
                    setMinValue(temp.data.min_calorie)
                } else {
                    setIsLoaded(true)
                    setError(error)
                }
            }
        )

        // The value is "all" until the slider is moved
        const search = (getLocal("Table_filter_"+props.ctx) ?? "").split("-")
        if(search.length === 2){
            setSelectMaxValue(search[1])
            setSelectMinValue(search[0])
            setIsLoaded(true)
        }
    },[token,props.ctx])
   

    const handleInput = (e) => {
        let minVal = 0 
        if (!isNaN(e.minValue)){
            minVal = e.minValue 
        }
        const maxVal = e.maxValue

        storeLocal("Table_filter_"+props.ctx,minVal+"-"+maxVal)
        props.onchange()
    }
    
    if (error) {
        return <ComponentAlertBox message={error.message} type='danger' context={getCleanTitleFromCtx(props.ctx)}/>
    } else if (!isLoaded) {
        return (
            <div className='filter-wide'><ComponentLoading type="field"/></div>
        )
    } else {
        return (
            <div className='filter-wide'>
                <h6 className='text-secondary'>Calorie</h6>
                <MultiRangeSlider
                    min={minValue}
                    max={maxValue}
                    style={{width:"100%", boxShadow:"none", border:"none"}}
                    step={5}
                    minValue={selectMinValue}
                    maxValue={selectMaxValue}
                    onChange={(e) => {
                        handleInput(e)
                    }}
                />
            </div>
        )
    }
}
  

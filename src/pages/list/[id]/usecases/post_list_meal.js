"use client"
import React, { useEffect, useRef, useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { getLocal } from '../../../../modules/storages/local'
import { fetchData, fetchRows } from '../../../../modules/body/fetch_data'
import ComponentLoading from '../../../../atoms/loading'

export default function PostListMeal({ctx, list_id, items, onchange}) {
    //Initial variable
    const [error, setError] = useState(false)
    const [options, setOptions] = useState(null)
    const [attempt, setAttempt] = useState(0)
    const [slug, setSlug] = useState("")
    const [picked, setPicked] = useState(null)
    const [isSaving, setIsSaving] = useState(false)
    const slugRef = useRef("")
    const token = getLocal("token_key")

    useEffect(() => {
        setError(false)
        fetchRows('/consume/list/select', token).then(setOptions).catch(() => setError(true))
    }, [token, attempt])

    // Calorie and price of the meal, so the user can compare it before adding. The meal can also be added without them
    const handlePick = (val) => {
        slugRef.current = val
        setSlug(val)
        setPicked(null)
        if(!val) return

        fetchData(`/list/check/${val}/${list_id}`, token)
            .then(result => slugRef.current === val && setPicked(result))
            .catch(() => null)
    }

    // Services
    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSaving(true)
        try {
            await Axios.post(`${process.env.GATSBY_API_URL}/api/v1/list/create_rel`, JSON.stringify({ consume_slug: slug, list_id: list_id }), {
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                }
            })
            Swal.fire({
                title: "Success!",
                text: "Consume added to the list",
                icon: "success"
            })
            onchange()
        } catch (error) {
            setIsSaving(false)
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: error.response?.status === 409 ? "This consume is already in the list" : "Something went wrong!",
            })
        }
    }

    if(error){
        return <p className='smart-notice' role='alert'>We couldn't load your consumes. <button type='button' className='btn btn-link p-0 align-baseline' onClick={() => setAttempt(attempt + 1)}>Try again</button></p>
    }
    if(!options){
        return <div className='mb-3'><ComponentLoading type="field"/></div>
    }

    const available = options.filter(dt => !items.some(item => item.slug_name === dt.slug_name))
    if(available.length === 0){
        return <p className='smart-notice'>There is no other consume to add. <a href='/add_consume'>Add a new consume</a> first.</p>
    }

    return (
        <form className='list-add' onSubmit={handleSubmit}>
            <div className="form-floating">
                <select className="form-select" id={ctx} value={slug} onChange={(e)=>handlePick(e.target.value)} required>
                    <option value="">---</option>
                    {available.map(dt => <option key={dt.slug_name} value={dt.slug_name}>{dt.consume_name}</option>)}
                </select>
                <label htmlFor={ctx}>Select Consume</label>
            </div>
            <button type='submit' className='btn btn-success' disabled={!slug || isSaving}>{isSaving ? 'Adding...' : 'Add'}</button>
            {
                picked &&
                    <p className='card-caption' aria-live='polite'>
                        <b>{picked.calorie ?? 0} Cal</b>, {picked.average_price > 0 ? `Rp. ${picked.average_price.toLocaleString()}` : 'no price'}, {[picked.consume_from, picked.provide].filter(Boolean).join(', ')}
                    </p>
            }
        </form>
    )
}

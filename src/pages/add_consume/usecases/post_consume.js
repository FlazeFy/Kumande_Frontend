"use client"
import Axios from 'axios'
import React from 'react'
import { getLocal } from '../../../modules/storages/local'
import { useState, useEffect } from "react"
import Swal from 'sweetalert2'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faClock, faFloppyDisk, faRotateLeft, faWandMagicSparkles } from "@fortawesome/free-solid-svg-icons"
import { add_firestore } from '../../../modules/firebase/command'
import GetExistedConsume from './get_existed_consume'
import InputImage from '../../../molecules/input_image'
import { convertDatetime, getConsumeTimeCategory, getListData, getSingleData } from '../../../modules/helpers/converter'
import consumeFromTokens from '../../../design_token/variable/consume_from'
import consumeTypeTokens from '../../../design_token/variable/consume_type'
import paymentMethodTokens from '../../../design_token/variable/payment_method'
import { type_icon } from '../../../organisms/container_consume'
import ComponentLoading from '../../../atoms/loading'
import InputIngredient from '../../../molecules/input_ingredient'
import ComponentBodyCheck from '../../../molecules/body_check'
import useBodyCheck from '../../../modules/body/use_body_check'
import { confirmBodyCheck } from '../../../modules/body/confirm_check'
import { toDay } from '../../../modules/helpers/haid'

const firestore_timeout = 5000
const free_method = ['Free', 'Gift']
const empty_form = {
    consume_name: '',
    consume_type: 'Food',
    consume_from: 'GoFood',
    consume_comment: '',
    provide: '',
    main_ing: '',
    calorie: '',
    payment_method: 'GoPay',
    payment_price: '',
    tags: []
}

const getLocalNow = () => {
    const now = new Date()
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export default function PostConsume() {
    //Initial variable
    const token = getLocal("token_key")
    const body = useBodyCheck()
    const [tags, setTags] = useState(null)
    const [form, setForm] = useState(empty_form)
    const [consumeAt, setConsumeAt] = useState('')
    const [imageFile, setImageFile] = useState(null)
    const [oldImage, setOldImage] = useState(null)
    const [picked, setPicked] = useState(null)
    const [history, setHistory] = useState(null)
    const [isSubmitting, setIsSubmitting] = useState(false)

    const url = `${process.env.GATSBY_API_URL}/api/v1`
    const headers = { Authorization: `Bearer ${token}` }
    const is_free = free_method.includes(form.payment_method)
    const is_picked_name = picked !== null && picked.consume_name === form.consume_name

    useEffect(() => {
        setConsumeAt(getLocalNow())

        fetch(`${process.env.GATSBY_API_URL}/api/v1/tag`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        .then(res => res.json())
            .then(
            (result) => {
                setTags(getListData(result.data) ?? [])
            },
            () => {
                setTags([])
            }
        )
    },[token])

    const setField = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

    const toggleTag = (slug, name) => {
        const is_selected = form.tags.some(dt => dt.slug_name === slug)
        setField('tags', is_selected ? form.tags.filter(dt => dt.slug_name !== slug) : [...form.tags, { slug_name: slug, tag_name: name }])
    }

    const handleImage = (file) => {
        setImageFile(file)
        setOldImage(null)
    }

    const resetForm = () => {
        setForm(empty_form)
        setImageFile(null)
        setOldImage(null)
        setPicked(null)
        setHistory(null)
    }

    const handlePick = (item) => {
        setPicked(item)
        setForm({
            consume_name: item.consume_name,
            consume_type: item.consume_type,
            consume_from: item.consume_from,
            consume_comment: item.consume_comment ?? '',
            provide: item.detail.provide ?? '',
            main_ing: item.detail.main_ing ?? '',
            calorie: item.detail.calorie ?? '',
            payment_method: item.payment_method ?? 'Free',
            payment_price: item.payment_price ?? '',
            tags: item.consume_tag ?? []
        })
        setImageFile(null)
        setOldImage(item.gallery_url)
        setHistory(null)

        fetch(`${url}/consume/detail/${item.slug_name}`, { headers })
            .then(res => res.json())
            .then(result => setHistory(result.data ? { slug: item.slug_name, payment: result.data.payment ?? [], schedule: result.data.schedule ?? [] } : null))
            .catch(() => setHistory(null))
    }

    // Services
    // Firestore only keeps a copy and never answers while offline, so it must not block the save
    const getFirebaseId = (data) => Promise.race([
        add_firestore(data, 'consume').catch(() => null),
        new Promise(resolve => setTimeout(() => resolve(null), firestore_timeout))
    ])

    // Older API answers do not return the new id, so look it up by its name
    const getSavedId = async (response) => {
        if(response.data.data?.id) return response.data.data.id

        const list = await Axios.get(`${url}/consume/list/select`, { headers })
        const saved = getListData(list.data.data)?.find(dt => dt.consume_name === form.consume_name.trim())
        const detail = await Axios.get(`${url}/consume/detail/${saved.slug_name}`, { headers })
        return detail.data.data.id
    }

    const uploadImage = async (response) => {
        const data = new FormData()
        data.append('consume_id', await getSavedId(response))
        data.append('file', imageFile)
        await Axios.post(`${url}/consume/gallery`, data, { headers: { ...headers, 'Accept': 'application/json' } })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if(!await confirmBodyCheck(body, form.main_ing, form.consume_name)) return
        setIsSubmitting(true)

        try {
            const consumeDetail = [{
                provide: form.provide.trim(),
                calorie: Number(form.calorie),
                main_ing: form.main_ing.trim()
            }]
            const data = {
                consume_type: form.consume_type,
                token_fcm: 'lorem', // for now
                consume_name: form.consume_name.trim(),
                consume_detail: consumeDetail,
                consume_from: form.consume_from,
                consume_at: new Date(consumeAt).toISOString(),
                is_favorite: is_picked_name ? picked.is_favorite ?? 0 : 0,
                consume_tag: form.tags.length > 0 ? JSON.stringify(form.tags) : null,
                consume_comment: form.consume_comment.trim() || null,
                gallery_url: oldImage,
                is_payment: is_free ? 0 : 1
            }

            data.firebase_id = await getFirebaseId(data)
            data.consume_detail = JSON.stringify(consumeDetail)
            data.payment_method = form.payment_method
            data.payment_price = is_free ? 0 : Number(form.payment_price)

            const response = await Axios.post(`${url}/consume/create`, JSON.stringify(data), {
                headers: {
                    ...headers,
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                }
            })

            // The consume is saved from here, a failed photo must not look like a failed consume
            let is_image_failed = false
            if(imageFile){
                try {
                    await uploadImage(response)
                } catch (error) {
                    is_image_failed = true
                }
            }

            await Swal.fire(is_image_failed ? {
                title: "Saved without the photo",
                text: "The consume is saved, but the photo could not be uploaded. You can add it later from the consume page.",
                icon: "warning"
            } : {
                title: "Success!",
                text: "Consume saved",
                icon: "success"
            })
            window.location.href = '/history'
        } catch (error) {
            // Validation errors come as { field: [message] }
            const result = error.response?.data?.result
            const message = result && typeof result === 'object' ? Object.values(result).flat()[0] : null

            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: message ?? "Something went wrong!",
            })
            setIsSubmitting(false)
        }
    }

    // A tag from a past consume can be missing from the first page of the tag list
    const tag_options = (tags ?? []).map(dt => ({ slug_name: dt.tag_slug, tag_name: dt.tag_name }))
    form.tags.forEach(dt => {
        if(!tag_options.some(opt => opt.slug_name === dt.slug_name)) tag_options.push(dt)
    })

    return (
        <form className='consume-form' onSubmit={handleSubmit}>
            <aside className='form-card'>
                <InputImage id='consume-image-input' file={imageFile} old_url={oldImage} onchange={handleImage}/>
            </aside>
            <div className='form-main'>
                <section className='form-card'>
                    <h2 className='card-title'>What did you have?</h2>
                    <div className="form-floating">
                        <input type="text" className="form-control" id="consume-name-input" placeholder="Name" autoComplete="off" required minLength={4} maxLength={75} 
                            value={form.consume_name} onChange={(e) => setField('consume_name', e.target.value)}/>
                        <label htmlFor="consume-name-input">Name</label>
                    </div>
                    {
                        is_picked_name ?
                            <div className='past-picked'>
                                <p><FontAwesomeIcon icon={faWandMagicSparkles}/> Filled from your past consume. Change anything that is different this time.</p>
                                <button type='button' className='btn btn-light' onClick={resetForm}><FontAwesomeIcon icon={faRotateLeft}/> Start over</button>
                                {
                                    history && history.slug === picked.slug_name && (history.payment.length > 0 || history.schedule.length > 0) &&
                                        <ul>
                                            {history.payment.slice(-3).map((dt, idx) => (
                                                <li key={`payment_${idx}`}>{convertDatetime(dt.created_at, 'calendar')}, Rp. {Number(dt.payment_price ?? 0).toLocaleString()} with {dt.payment_method}</li>
                                            ))}
                                            {history.schedule.map((dt, idx) => {
                                                const time = getSingleData(dt.schedule_time) ?? {}
                                                return <li key={`schedule_${idx}`}>Scheduled for {time.day} {time.category} at {time.time}</li>
                                            })}
                                        </ul>
                                }
                            </div>
                        :
                            <GetExistedConsume search={form.consume_name} onpick={handlePick}/>
                    }
                    <fieldset className='type-picker'>
                        <legend className='visually-hidden'>Type</legend>
                        {
                            consumeTypeTokens.map(dt => (
                                <label key={dt}>
                                    <input type='radio' className='visually-hidden' name='consume-type' value={dt} checked={form.consume_type === dt} onChange={() => setField('consume_type', dt)}/>
                                    <span><FontAwesomeIcon icon={type_icon[dt]}/> {dt}</span>
                                </label>
                            ))
                        }
                    </fieldset>
                    <div className='form-row'>
                        <InputIngredient id="consume-main-ing-input" value={form.main_ing} consume_name={form.consume_name} body={body} onchange={(val) => setField('main_ing', val)}/>
                        <div className="form-floating">
                            <input type="number" className="form-control" id="consume-calorie-input" placeholder="Calorie" required min={0} value={form.calorie} onChange={(e) => setField('calorie', e.target.value)}/>
                            <label htmlFor="consume-calorie-input">Calorie (Cal)</label>
                        </div>
                    </div>
                    <ComponentBodyCheck body={body} name={form.main_ing} consume_name={form.consume_name} day={consumeAt ? toDay(consumeAt) : undefined}/>
                </section>
                <section className='form-card'>
                    <h2 className='card-title'>
                        When and where
                        {consumeAt && <span className='level-chip' id='consume-time-chip'><FontAwesomeIcon icon={faClock}/> {getConsumeTimeCategory(new Date(consumeAt))}</span>}
                    </h2>
                    <div className="form-floating">
                        <input type="datetime-local" className="form-control" id="consume-at-input" required value={consumeAt} onChange={(e) => setConsumeAt(e.target.value)}/>
                        <label htmlFor="consume-at-input">Consume at</label>
                    </div>
                    <div className='form-row'>
                        <div className="form-floating">
                            <input type="text" className="form-control" id="consume-provide-input" placeholder="Place" required value={form.provide} onChange={(e) => setField('provide', e.target.value)}/>
                            <label htmlFor="consume-provide-input">Place or restaurant</label>
                        </div>
                        <div className="form-floating">
                            <select className="form-select" id="consume-from-input" value={form.consume_from} onChange={(e) => setField('consume_from', e.target.value)}>
                                {consumeFromTokens.map(dt => <option value={dt} key={dt}>{dt}</option>)}
                            </select>
                            <label htmlFor="consume-from-input">From</label>
                        </div>
                    </div>
                </section>
                <section className='form-card'>
                    <h2 className='card-title'>Payment</h2>
                    <div className='form-row'>
                        <div className="form-floating">
                            <select className="form-select" id="payment-method-input" value={form.payment_method} onChange={(e) => setField('payment_method', e.target.value)}>
                                {paymentMethodTokens.map(dt => <option value={dt} key={dt}>{dt}</option>)}
                            </select>
                            <label htmlFor="payment-method-input">Method</label>
                        </div>
                        <div className="form-floating">
                            <input type="number" className="form-control" id="payment-price-input" placeholder="Price" required={!is_free} disabled={is_free} min={0} max={10000000} 
                                value={is_free ? 0 : form.payment_price} onChange={(e) => setField('payment_price', e.target.value)}/>
                            <label htmlFor="payment-price-input">Price (Rp)</label>
                        </div>
                    </div>
                </section>
                <section className='form-card'>
                    <h2 className='card-title'>Tags and comment</h2>
                    {
                        tags === null ?
                            <ComponentLoading type="chips"/>
                        : tag_options.length > 0 &&
                            <div className='tag-picker'>
                                {
                                    tag_options.map(dt => (
                                        <button type='button' key={dt.slug_name} aria-pressed={form.tags.some(tag => tag.slug_name === dt.slug_name)} onClick={() => toggleTag(dt.slug_name, dt.tag_name)}>#{dt.tag_name}</button>
                                    ))
                                }
                            </div>
                    }
                    <div className="form-floating">
                        <textarea className="form-control" style={{minHeight:"100px"}} id="consume-comment-input" placeholder="Comment" maxLength={255} value={form.consume_comment} onChange={(e) => setField('consume_comment', e.target.value)}></textarea>
                        <label htmlFor="consume-comment-input">Comment</label>
                    </div>
                </section>
                <button type='submit' className='btn btn-primary form-submit' disabled={isSubmitting}>
                    <FontAwesomeIcon icon={faFloppyDisk}/> {isSubmitting ? 'Saving...' : is_free ? 'Save Consume' : 'Save Consume & Payment'}
                </button>
            </div>
        </form>
    )
}

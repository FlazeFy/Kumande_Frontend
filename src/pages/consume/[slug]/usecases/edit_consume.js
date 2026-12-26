"use client"
import React, { useEffect, useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFloppyDisk } from "@fortawesome/free-solid-svg-icons"
import consumeFromTokens from '../../../../design_token/variable/consume_from'
import consumeTypeTokens from '../../../../design_token/variable/consume_type'
import { getLocal } from '../../../../modules/storages/local'
import { getListData } from '../../../../modules/helpers/converter'
import { fetchData } from '../../../../modules/body/fetch_data'
import { confirmBodyCheck } from '../../../../modules/body/confirm_check'
import { getLocalDay } from '../../../../modules/helpers/date'
import useBodyCheck from '../../../../modules/body/use_body_check'
import { type_icon } from '../../../../organisms/container_consume'
import ComponentLoading from '../../../../atoms/loading'
import ComponentBodyCheck from '../../../../molecules/body_check'
import InputIngredient from '../../../../molecules/input_ingredient'

export default function EditConsume({ctx, data, onchange}){
    //Initial variable
    const [detail, ...other_details] = data.consume_detail
    const [tags, setTags] = useState(null)
    const [isSaving, setIsSaving] = useState(false)
    const token = getLocal("token_key")
    const body = useBodyCheck()

    // Form
    const [form, setForm] = useState({
        consume_name: data.consume_name,
        consume_type: data.consume_type,
        consume_from: data.consume_from,
        consume_comment: data.consume_comment ?? '',
        provide: detail?.provide ?? '',
        main_ing: detail?.main_ing ?? '',
        calorie: detail?.calorie ?? '',
        tags: (data.consume_tag ?? []).map(({ slug_name, tag_name }) => ({ slug_name, tag_name }))
    })
    const setField = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

    useEffect(() => {
        // Without the list, the tags of this consume can still be taken off
        fetchData('/tag', token).then(result => setTags(getListData(result) ?? [])).catch(() => setTags([]))
    }, [token])

    // A tag of this consume can be missing from the first page of the tag list
    const tag_options = (tags ?? []).map(dt => ({ slug_name: dt.tag_slug, tag_name: dt.tag_name }))
    ;[...(data.consume_tag ?? []), ...form.tags].forEach(dt => {
        if(!tag_options.some(opt => opt.slug_name === dt.slug_name)) tag_options.push(dt)
    })

    const isPicked = (slug) => form.tags.some(dt => dt.slug_name === slug)
    const toggleTag = ({ slug_name, tag_name }) => setField('tags', isPicked(slug_name) ? form.tags.filter(dt => dt.slug_name !== slug_name) : [...form.tags, { slug_name, tag_name }])

    // Services
    const handleSubmit = async (e) => {
        e.preventDefault()
        // Changing only the comment or tags of an old consume doesn't need the question again
        const is_food_changed = form.consume_name !== data.consume_name || form.main_ing !== (detail?.main_ing ?? '')
        if(is_food_changed && !await confirmBodyCheck(body, form.main_ing, form.consume_name)) return

        // The API replaces all details, so send back what this form doesn't show. Another place is not on the old location
        const provide = form.provide.trim()
        const location = provide === detail?.provide ? { provide_lat: detail.provide_lat, provide_long: detail.provide_long } : {}
        const consume_detail = [{ ...location, provide, calorie: Number(form.calorie), main_ing: form.main_ing.trim() }, ...other_details]

        setIsSaving(true)
        try {
            const response = await Axios.put(`${process.env.GATSBY_API_URL}/api/v1/consume/update/data/${data.id}`, JSON.stringify({
                consume_type: form.consume_type,
                consume_name: form.consume_name.trim(),
                consume_detail: JSON.stringify(consume_detail),
                consume_from: form.consume_from,
                consume_tag: form.tags.length > 0 ? JSON.stringify(form.tags) : null,
                consume_comment: form.consume_comment.trim() || null
            }), {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                }
            })
            Swal.fire({
                title: "Success!",
                text: response.data.message,
                icon: "success"
            })
            onchange()
        } catch (error) {
            // Validation errors come as { field: [message] }
            const result = error.response?.data?.result
            const message = result && typeof result === 'object' ? Object.values(result).flat()[0] : null

            setIsSaving(false)
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: message ?? "Something went wrong!",
            })
        }
    }

    return (
        <form className='form-card' onSubmit={handleSubmit}>
            <h2 className='card-title'>Edit this consume</h2>
            <div className="form-floating">
                <input type="text" className="form-control" id={`${ctx}_name`} placeholder="Name" autoComplete="off" required minLength={4} maxLength={75} value={form.consume_name} onChange={(e) => setField('consume_name', e.target.value)}/>
                <label htmlFor={`${ctx}_name`}>Name</label>
            </div>
            <fieldset className='type-picker'>
                <legend className='visually-hidden'>Type</legend>
                {
                    consumeTypeTokens.map(dt => (
                        <label key={dt}>
                            <input type='radio' className='visually-hidden' name={`${ctx}_type`} value={dt} checked={form.consume_type === dt} onChange={() => setField('consume_type', dt)}/>
                            <span><FontAwesomeIcon icon={type_icon[dt]}/> {dt}</span>
                        </label>
                    ))
                }
            </fieldset>
            <div className='form-row'>
                <InputIngredient id="edit-main-ing-input" value={form.main_ing} consume_name={form.consume_name} body={body} onchange={(val) => setField('main_ing', val)}/>
                <div className="form-floating">
                    <input type="number" className="form-control" id={`${ctx}_calorie`} placeholder="Calorie" required min={0} max={100000} value={form.calorie} onChange={(e) => setField('calorie', e.target.value)}/>
                    <label htmlFor={`${ctx}_calorie`}>Calorie (Cal)</label>
                </div>
            </div>
            <ComponentBodyCheck body={body} name={form.main_ing} consume_name={form.consume_name} day={getLocalDay(data.consume_at ?? data.created_at) ?? undefined}/>
            <div className='form-row'>
                <div className="form-floating">
                    <input type="text" className="form-control" id={`${ctx}_provide`} placeholder="Place" required maxLength={255} value={form.provide} onChange={(e) => setField('provide', e.target.value)}/>
                    <label htmlFor={`${ctx}_provide`}>Place or restaurant</label>
                </div>
                <div className="form-floating">
                    <select className="form-select" id={`${ctx}_from`} value={form.consume_from} onChange={(e) => setField('consume_from', e.target.value)}>
                        {consumeFromTokens.map(dt => <option value={dt} key={dt}>{dt}</option>)}
                    </select>
                    <label htmlFor={`${ctx}_from`}>From</label>
                </div>
            </div>
            <div className="form-floating">
                <textarea className="form-control" style={{minHeight:"100px"}} id={`${ctx}_comment`} placeholder="Comment" maxLength={255} value={form.consume_comment} onChange={(e) => setField('consume_comment', e.target.value)}></textarea>
                <label htmlFor={`${ctx}_comment`}>Comment</label>
            </div>
            {
                tags === null ?
                    <ComponentLoading type="chips"/>
                : tag_options.length > 0 &&
                    <div className='tag-picker' role='group' aria-label='Tags'>
                        {
                            tag_options.map(dt => (
                                <button type='button' key={dt.slug_name} aria-pressed={isPicked(dt.slug_name)} onClick={() => toggleTag(dt)}>#{dt.tag_name}</button>
                            ))
                        }
                    </div>
            }
            <button type='submit' className='btn btn-primary form-submit' disabled={isSaving}><FontAwesomeIcon icon={faFloppyDisk}/> {isSaving ? 'Saving...' : 'Save Changes'}</button>
        </form>
    )
}

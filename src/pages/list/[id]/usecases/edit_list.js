"use client"
import React, { useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFloppyDisk } from '@fortawesome/free-solid-svg-icons'
import { getLocal } from '../../../../modules/storages/local'
import ComponentContainerTag from '../../../../molecules/container_tag'

export default function EditList({ctx, list_id, data, onchange}) {
    //Initial variable
    const [listName, setListName] = useState(data.list_name)
    const [listDesc, setListDesc] = useState(data.list_desc ?? "")
    const [isSaving, setIsSaving] = useState(false)

    // Services
    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSaving(true)
        try {
            await Axios.put(`${process.env.GATSBY_API_URL}/api/v1/list/update/data/${list_id}`, JSON.stringify({
                list_name: listName.trim(),
                list_desc: listDesc.trim() || null
            }), {
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${getLocal("token_key")}`
                }
            })
            onchange()
            Swal.fire({
                title: "Success!",
                text: "List saved",
                icon: "success"
            })
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: error.response?.status === 409 ? "You already have a list with this name" : "Something went wrong!",
            })
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <section className='page-panel'>
            <h2 className='card-title mb-3'>About this list</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-floating mb-3">
                    <input type="text" className="form-control" id={`${ctx}_name`} placeholder="List Name" value={listName} onChange={(e)=>setListName(e.target.value)} maxLength={75} pattern=".*\S.*" required></input>
                    <label htmlFor={`${ctx}_name`}>List Name</label>
                </div>
                <div className="form-floating mb-3">
                    <textarea className="form-control" id={`${ctx}_desc`} placeholder="Description" style={{minHeight:"110px"}} value={listDesc} onChange={(e)=>setListDesc(e.target.value)} maxLength={255}></textarea>
                    <label htmlFor={`${ctx}_desc`}>Description</label>
                </div>
                <button type='submit' className='btn btn-primary w-100' disabled={isSaving}><FontAwesomeIcon icon={faFloppyDisk}/> {isSaving ? 'Saving...' : 'Save Changes'}</button>
            </form>
            <div className='mt-4'/>
            <ComponentContainerTag container_title="Tags" list_tag={data.list_tag?.length > 0 ? data.list_tag : null}/>
        </section>
    )
}

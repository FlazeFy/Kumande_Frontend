"use client"
import React, { useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFloppyDisk } from '@fortawesome/free-solid-svg-icons'
import { getLocal } from '../../../modules/storages/local'

export default function PostList({ctx}) {
    //Initial variable
    const [listName, setListName] = useState("")
    const [listDesc, setListDesc] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    // Services
    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSaving(true)
        try {
            const response = await Axios.post(`${process.env.GATSBY_API_URL}/api/v1/list/create`, JSON.stringify({
                list_name: listName.trim(),
                list_desc: listDesc.trim() || null
            }), {
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${getLocal("token_key")}`
                }
            })
            await Swal.fire({
                title: "Success!",
                text: "List created. Now add your first meal to it",
                icon: "success"
            })
            // A new list is empty, so go where the meals are added
            const id = response.data.data?.id
            window.location.href = id ? `/list/${id}` : '/list'
        } catch (error) {
            setIsSaving(false)
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: error.response?.status === 409 ? "You already have a list with this name" : "Something went wrong!",
            })
        }
    }

    return (
        <form onSubmit={handleSubmit}>
            <div className="form-floating mb-3">
                <input type="text" className="form-control" id={`${ctx}_name`} placeholder="List Name" value={listName} onChange={(e) => setListName(e.target.value)} minLength={3} maxLength={75} pattern=".*\S.*\S.*\S.*" title="At least 3 characters" required></input>
                <label htmlFor={`${ctx}_name`}>List Name</label>
            </div>
            <div className="form-floating mb-3">
                <textarea className="form-control" id={`${ctx}_desc`} placeholder="Description (optional)" style={{minHeight:"110px"}} value={listDesc} onChange={(e) => setListDesc(e.target.value)} maxLength={255}></textarea>
                <label htmlFor={`${ctx}_desc`}>Description (optional)</label>
            </div>
            <button type='submit' className='btn btn-primary w-100' disabled={isSaving}><FontAwesomeIcon icon={faFloppyDisk}/> {isSaving ? 'Saving...' : 'Save List'}</button>
        </form>
    )
}

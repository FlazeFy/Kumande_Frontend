"use client"
import React, { useRef, useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFloppyDisk } from '@fortawesome/free-solid-svg-icons'
import { getLocal } from '../../../../modules/storages/local'
import InputImage from '../../../../molecules/input_image'

export default function PostGallery({ctx, consume_id, onchange}) {
    //Initial variable
    const [file, setFile] = useState(null)
    const [galleryDesc, setGalleryDesc] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const formRef = useRef(null)

    // Services
    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSaving(true)
        try {
            // The API stores the photo itself, so it needs the file and not a url
            const data = new FormData()
            data.append('consume_id', consume_id)
            data.append('file', file)
            if(galleryDesc.trim()) data.append('gallery_desc', galleryDesc.trim())

            await Axios.post(`${process.env.GATSBY_API_URL}/api/v1/consume/gallery`, data, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${getLocal("token_key")}`,
                }
            })
            formRef.current?.closest('.modal')?.querySelector('.btn_close_modal')?.click()
            setFile(null)
            setGalleryDesc("")
            onchange()
            Swal.fire({
                title: "Success!",
                text: "Photo added",
                icon: "success"
            })
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: error.response?.status === 422 && error.response.data?.message ? error.response.data.message : "Something went wrong!",
            })
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <form ref={formRef} className='gallery-form' onSubmit={handleSubmit}>
            <InputImage id={`${ctx}_file`} file={file} onchange={setFile}/>
            <div className="form-floating">
                <textarea className="form-control" id={`${ctx}_desc`} placeholder="Description (optional)" style={{minHeight:"90px"}} value={galleryDesc} onChange={(e) => setGalleryDesc(e.target.value)} maxLength={144}></textarea>
                <label htmlFor={`${ctx}_desc`}>Description (optional)</label>
            </div>
            <button type='submit' className='btn btn-primary w-100' disabled={!file || isSaving}><FontAwesomeIcon icon={faFloppyDisk}/> {isSaving ? 'Uploading...' : 'Save Photo'}</button>
        </form>
    )
}

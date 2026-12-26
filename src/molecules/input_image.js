"use client"
import React, { useEffect, useRef, useState } from 'react'
import Swal from 'sweetalert2'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCamera, faTrash } from "@fortawesome/free-solid-svg-icons"

// Same limit as the API
const allowed_type = ['image/jpeg', 'image/png']
const max_size = 7000000

// id must be unique on the page. old_url is a photo that is already uploaded
export default function InputImage({id, file, old_url, onchange}) {
    //Initial variable
    const [preview, setPreview] = useState(null)
    const [isDragging, setIsDragging] = useState(false)
    const inputRef = useRef(null)
    const image = preview ?? old_url

    useEffect(() => {
        if(!file){
            setPreview(null)
            return
        }
        const url = URL.createObjectURL(file)
        setPreview(url)
        return () => URL.revokeObjectURL(url)
    },[file])

    const handleFile = (picked) => {
        if(!picked) return

        if(!allowed_type.includes(picked.type) || picked.size > max_size){
            Swal.fire({
                icon: "error",
                title: "Can't use this image",
                text: "Use a JPG or PNG image under 7 MB",
            })
            return
        }
        onchange(picked)
    }

    return (
        <div className='photo-field'>
            <label 
                className={`photo-drop${isDragging ? ' is-dragging' : ''}${image ? ' is-filled' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => { e.preventDefault(); setIsDragging(false); handleFile(e.dataTransfer.files[0]) }}>
                <input type='file' id={id} className='visually-hidden' ref={inputRef} accept='image/jpeg,image/png' aria-label='Consume image'
                    onChange={(e) => { handleFile(e.target.files[0]); e.target.value = '' }}/>
                {image && <img src={image} alt='Consume preview'/>}
                <span className='photo-hint'>
                    <span className='card-icon'><FontAwesomeIcon icon={faCamera}/></span>
                    <b>{image ? 'Change photo' : 'Add a photo'}</b>
                    {!image && <span>Drop it here or tap to choose.<br/>JPG or PNG, up to 7 MB</span>}
                </span>
            </label>
            {
                image &&
                    <div className='photo-action'>
                        <span>{file ? file.name : 'Photo from your past consume'}</span>
                        <button type='button' className='btn btn-light' onClick={() => onchange(null)}><FontAwesomeIcon icon={faTrash}/> Remove</button>
                    </div>
            }
        </div>
    )
}

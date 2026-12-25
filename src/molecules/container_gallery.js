"use client"
import React from 'react'
import ComponentText from '../atoms/text'

export default function ComponentContainerGallery(props) {
    return (
        <div className='text-start'>
            <img className='img img-fluid rounded' src={props.image_url} alt={props.image_url}></img>
            <div className='mt-2'/>
            <ComponentText text_type="mini_sub_heading" body={props.body}/>
            {
                props.created_at && <ComponentText text_type="mini_content" body={`Posted at ${props.created_at}`}/>
            }
        </div>
    )
}
  
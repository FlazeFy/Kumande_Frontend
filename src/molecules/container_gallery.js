"use client"
import React from 'react'
import { convertDatetime } from '../modules/helpers/converter'
import ComponentText from '../atoms/text'

export default function ComponentContainerGallery(props) {
    return (
        <div className='text-start'>
            <img className='img img-fluid rounded w-100' src={props.image_url} alt={props.body ?? `Photo of ${props.title}`} loading='lazy'></img>
            <div className='mt-3'/>
            {props.body && <ComponentText text_type="mini_sub_heading" body={props.body}/>}
            {
                props.created_at && <ComponentText text_type="mini_content" body={`Posted at ${convertDatetime(props.created_at, 'calendar')}`}/>
            }
        </div>
    )
}

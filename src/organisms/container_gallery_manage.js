"use client"
import React from 'react'
import ComponentContainerGallery from '../molecules/container_gallery'
import ComponentModal from '../molecules/modal'

// A small photo that opens in a popup
export default function ComponentContainerGalleryManage(props) {
    return (
        <ComponentModal button_template={
            <button type='button' className='gallery-tile' data-bs-toggle="modal" data-bs-target={`#gallery-${props.id}`} title={props.body ?? 'Open photo'}>
                <img src={props.image_url} alt={props.body ?? `Photo of ${props.title}`} loading='lazy'/>
            </button>}
            id={`gallery-${props.id}`}
            title={props.title}
            body={<ComponentContainerGallery body={props.body} image_url={props.image_url} created_at={props.created_at} title={props.title}/>}
        />
    )
}

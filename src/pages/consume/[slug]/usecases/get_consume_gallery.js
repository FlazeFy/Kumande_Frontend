"use client"
import React, { useCallback, useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus } from '@fortawesome/free-solid-svg-icons'

import { getLocal } from '../../../../modules/storages/local'
import { getListData } from '../../../../modules/helpers/converter'
import { fetchData } from '../../../../modules/body/fetch_data'
import ComponentLoading from '../../../../atoms/loading'
import ComponentModal from '../../../../molecules/modal'
import ComponentContainerGalleryManage from '../../../../organisms/container_gallery_manage'
import PostGallery from './post_gallery'

export default function GetConsumeGallery({ctx, id, slug, consume_name}) {
    //Initial variable
    const [error, setError] = useState(false)
    const [items, setItems] = useState(null)
    const token = getLocal("token_key")

    const fetchGallery = useCallback(() => {
        setError(false)
        fetchData(`/consume/gallery/${slug}`, token)
            .then(result => setItems(getListData(result) ?? []))
            .catch(() => setError(true))
    }, [token, slug])

    useEffect(() => {
        fetchGallery()
    }, [fetchGallery])

    const getBody = () => {
        if(error) return <p className='smart-notice' role='alert'>We couldn't load the photos. <button type='button' className='btn btn-link p-0 align-baseline' onClick={fetchGallery}>Try again</button></p>
        if(!items) return <ComponentLoading type="photos"/>
        if(items.length === 0) return <p className='consume-empty'>No photo yet. Add one to remember how it looked.</p>

        return (
            <div className='gallery-grid'>
                {
                    items.map(dt => (
                        <ComponentContainerGalleryManage key={dt.id} image_url={dt.gallery_url} id={dt.id} body={dt.gallery_desc} created_at={dt.created_at} title={consume_name}/>
                    ))
                }
            </div>
        )
    }

    return (
        <section className='page-panel'>
            <div className='card-head'>
                <h2 className='card-title'>Gallery</h2>
                <ComponentModal id="addGalleryModal" title="Add Photo" button_class="btn btn-primary" button_icon={<FontAwesomeIcon icon={faPlus} className="me-2"/>}
                    body={<PostGallery ctx={`${ctx}_add`} consume_id={id} onchange={fetchGallery}/>}/>
            </div>
            {getBody()}
        </section>
    )
}

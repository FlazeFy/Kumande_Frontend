"use client"
import React from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faLocationDot } from "@fortawesome/free-solid-svg-icons"
import ComponentContainerMaps from '../../../../molecules/container_maps'

// Only when the meal has a location
export default function GetConsumePlace({items}) {
    const place = items.find(dt => dt.provide_lat != null && dt.provide_long != null)
    if(!place) return null

    return (
        <section className='page-panel'>
            <h2 className='card-title'>{place.provide}</h2>
            <div className='consume-map'>
                {/* The map only reads its center once */}
                <ComponentContainerMaps key={`${place.provide_lat},${place.provide_long}`} location_lat={place.provide_lat} location_lang={place.provide_long} location_name={place.provide} height='240px'/>
            </div>
            <a className='btn btn-success w-100' href={`https://www.google.com/maps/place/${place.provide_lat},${place.provide_long}`} target='_blank' rel='noreferrer'><FontAwesomeIcon icon={faLocationDot}/> See On Maps</a>
        </section>
    )
}

"use client"
import React from 'react'
import ComponentLoading from '../atoms/loading'

// A small box with a picture next to its numbers. stats : [{ label, value }], media replaces the picture
export default function ComponentProfileSummaryInfo({title, urlImg, media, stats, empty, url, url_name, status, onretry}) {
    if(status === 'loading') return <ComponentLoading type="profile_summary"/>

    const retry = <button type='button' className='btn btn-link p-0 align-baseline' onClick={onretry}>Try again</button>

    return (
        <section className="card-box profile-summary">
            <div className="card-head">
                <h2 className="card-title">{title}</h2>
                {url && <a href={url}>{url_name}</a>}
            </div>
            {
                status === 'error' ?
                    <p className='smart-notice mb-0' role='alert'>We couldn't load this. {retry}</p>
                :
                    <>
                        <div className="profile-summary-body">
                            {(!empty && media) || <img src={urlImg} alt=""/>}
                            {
                                empty ?
                                    <p className='mb-0'>{empty}</p>
                                :
                                    <dl>
                                        {
                                            stats.map(dt => (
                                                <div key={dt.label}>
                                                    <dt>{dt.color && <i style={{background: dt.color}}/>}{dt.label}</dt>
                                                    <dd>{dt.value}</dd>
                                                </div>
                                            ))
                                        }
                                    </dl>
                            }
                        </div>
                        {status === 'cached' && <p className='card-caption mt-3'>This is your last saved data. {retry}</p>}
                    </>
            }
        </section>
    )
}

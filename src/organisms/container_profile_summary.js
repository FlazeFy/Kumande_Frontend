"use client"
import React from 'react'

const getValue = (val) => typeof val === 'number' ? val.toLocaleString() : val

export default function ComponentProfileSummaryInfo({builder, items, urlImg, title}) {
    return (
        <div className="box-content-header">
            <img className='img img-fluid' alt="" src={urlImg}/>
            <div className="content">
                <h3 className='mb-3'>{title}</h3>
                <div className="row">
                    {
                        builder != null ?
                            items && items.length > 0 ?
                                items.map((item, i, idx) => {
                                    return (
                                        builder.map((build, idx) => {
                                            return (
                                                <div className="col" key={`profile_summary_info_${idx}`}>
                                                    <h6>{build['column_name']}</h6>
                                                    <h6>{getValue(item[build['object_name']])} {build['extra_desc']}</h6>
                                                </div>
                                            )
                                        })
                                    )
                                })
                            :
                                builder.map((build, idx) => {
                                    return (
                                        <div className="col" key={`profile_summary_info_${idx}`}>
                                            <h6>{build['column_name']}</h6>
                                            <h6>-</h6>
                                        </div>
                                    )
                                })
                        :
                            items && items.map((item, idx) => {
                                return (
                                    <div className="col" key={`profile_summary_info_${idx}`}>
                                        <h6>{item['context']}</h6>
                                        <h6>{getValue(item['total'])}</h6>
                                    </div>
                                )
                            })
                    }
                </div>
            </div>
        </div>
    )
}
"use client"
import React from 'react'
import ComponentText from "../atoms/text"
import ComponentTextIcon from '../atoms/text_icon'
import ComponentTextMessageNoData from "../atoms/text_message_no_data"

export default function ComponentContainerConsumeList(props) {
    return (
        <div>
            <ComponentText text_type="sub_heading" body={props.container_title}/>
            {
                props.list_consume != null ?
                    <ul className='consume-list'>
                        {
                            props.list_consume.map((dt, idx) => {
                                return (
                                    <li key={`container_consume_${idx}`}>
                                        <ComponentTextIcon text_type={dt.consume_type} body={dt.consume_name}/>
                                        <span>{dt.consume_from}, {dt.provide}</span>
                                        <b>{dt.calorie} Cal</b>
                                    </li>
                                )
                            })
                        }
                    </ul>
                :   
                    <ComponentTextMessageNoData is_with_image={false}  message="No consume attached"/>
            }
        </div>
    )
}

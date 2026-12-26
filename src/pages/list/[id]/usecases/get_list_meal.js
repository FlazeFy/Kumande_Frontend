"use client"
import React, { useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus, faTrash, faXmark } from '@fortawesome/free-solid-svg-icons'
import { getLocal } from '../../../../modules/storages/local'
import ComponentTextIcon from '../../../../atoms/text_icon'
import PostListMeal from './post_list_meal'

export default function GetListMeal({ctx, list_id, items, onchange}) {
    //Initial variable
    const [isAdding, setIsAdding] = useState(false)

    // Services
    const handleRemove = async (dt) => {
        const answer = await Swal.fire({
            title: "Are you sure?",
            text: `${dt.consume_name} is taken out of this list. It stays in your history.`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Remove it!",
            cancelButtonText: "No, Cancel!"
        })
        if(!answer.isConfirmed) return

        try {
            await Axios.delete(`${process.env.GATSBY_API_URL}/api/v1/list/delete_rel/${dt.id}`, {
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${getLocal("token_key")}`
                }
            })
            onchange()
            Swal.fire({
                title: "Success!",
                text: "Consume removed from the list",
                icon: "success"
            })
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: "Something went wrong!",
            })
        }
    }

    return (
        <section className='page-panel'>
            <div className='card-head'>
                <h2 className='card-title'>List Consume</h2>
                <button type='button' className={isAdding ? 'btn btn-light' : 'btn btn-primary'} aria-expanded={isAdding} onClick={() => setIsAdding(!isAdding)}>
                    <FontAwesomeIcon icon={isAdding ? faXmark : faPlus}/> {isAdding ? 'Cancel' : 'Add Consume'}
                </button>
            </div>
            {
                isAdding && 
                    <PostListMeal ctx={`${ctx}_add`} list_id={list_id} items={items} onchange={() => {
                        setIsAdding(false)
                        onchange()
                    }}/>
            }
            {
                items.length > 0 ?
                    <ul className='list-meals'>
                        {
                            items.map(dt => (
                                <li key={dt.id}>
                                    <div>
                                        <ComponentTextIcon text_type={dt.consume_type} body={dt.consume_name} text_href={dt.slug_name && `/consume/${dt.slug_name}`}/>
                                        <p className='card-caption'>{[dt.consume_from, dt.provide].filter(Boolean).join(', ')}</p>
                                    </div>
                                    <b>{dt.calorie ?? 0} Cal</b>
                                    <span>{dt.average_price > 0 ? `Rp. ${dt.average_price.toLocaleString()}` : 'No price'}</span>
                                    <button type='button' className='btn btn-light' aria-label={`Remove ${dt.consume_name}`} title='Remove from this list' onClick={() => handleRemove(dt)}><FontAwesomeIcon icon={faTrash}/></button>
                                </li>
                            ))
                        }
                    </ul>
                :
                    <p className='mb-0'>This list is still empty. Press <b>Add Consume</b> to put your first meal in it.</p>
            }
        </section>
    )
}

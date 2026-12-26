"use client"
import React from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTrash } from '@fortawesome/free-solid-svg-icons'
import { getLocal } from '../../../../modules/storages/local'

export default function DeleteList({list_id}) {
    // Services
    const handleDelete = async () => {
        const answer = await Swal.fire({
            title: "Are you sure?",
            text: "The list is removed. The meals in it stay in your history.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete it!",
            cancelButtonText: "No, Cancel!"
        })
        if(!answer.isConfirmed) return

        try {
            await Axios.delete(`${process.env.GATSBY_API_URL}/api/v1/list/delete/${list_id}`, {
                headers: {
                    Accept: 'application/json',
                    Authorization: `Bearer ${getLocal("token_key")}`
                }
            })
            await Swal.fire({
                title: "Success!",
                text: "List deleted",
                icon: "success"
            })
            window.location.href = '/list'
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: "Something went wrong!",
            })
        }
    }

    return <button type='button' className='btn btn-danger' onClick={handleDelete}><FontAwesomeIcon icon={faTrash}/> Delete List</button>
}

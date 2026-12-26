"use client"
import React from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTrash } from '@fortawesome/free-solid-svg-icons'
import { getLocal } from '../../../../modules/storages/local'

export default function DeletePayment({id, onchange}) {
    // Services
    const handleDelete = async () => {
        const answer = await Swal.fire({
            title: "Are you sure?",
            text: "This will also impact on your budget analyze",
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, Delete it!",
            cancelButtonText: "No, Cancel!"
        })
        if(!answer.isConfirmed) return

        try {
            const response = await Axios.delete(`${process.env.GATSBY_API_URL}/api/v1/payment/delete/${id}`, {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': `Bearer ${getLocal("token_key")}`,
                }
            })
            onchange()
            Swal.fire({
                title: "Success!",
                text: response.data.message,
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

    return <button type='button' className='btn btn-danger' onClick={handleDelete}><FontAwesomeIcon icon={faTrash}/> Delete Payment</button>
}

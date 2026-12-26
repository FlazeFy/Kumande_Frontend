"use client"
import React, { useRef, useState } from 'react'
import Swal from 'sweetalert2'
import Axios from 'axios'

//Font awesome classicon
import { faEdit, faFloppyDisk, faXmark } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { getLocal } from '../../../../modules/storages/local'
import paymentMethodTokens from '../../../../design_token/variable/payment_method'
import DeletePayment from './delete_payment'

const free_method = ['Free', 'Gift']

export default function ManagePayment({dt, onchange}) {
    //Initial variable
    const [method, setMethod] = useState(dt.payment_method)
    const [price, setPrice] = useState(dt.payment_price)
    const [isSaving, setIsSaving] = useState(false)
    const closeRef = useRef(null)
    const id = `editPayment_${dt.id_payment}`
    const is_free = free_method.includes(method)

    // What was typed but not saved is gone when the popup opens again
    const handleOpen = () => {
        setMethod(dt.payment_method)
        setPrice(dt.payment_price)
    }

    const handleChanged = () => {
        closeRef.current?.click()
        onchange()
    }

    // Services
    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSaving(true)
        try {
            const response = await Axios.put(`${process.env.GATSBY_API_URL}/api/v1/payment/update/${dt.id_payment}`, JSON.stringify({
                payment_method: method,
                payment_price: is_free ? 0 : Number(price)
            }), {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getLocal("token_key")}`,
                }
            })
            handleChanged()
            Swal.fire({
                title: "Success!",
                text: response.data.message,
                icon: "success"
            })
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: error.response?.data?.message ?? "Something went wrong!",
            })
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <>
            <button type='button' className='btn btn-light' data-bs-toggle="modal" data-bs-target={`#${id}`} aria-label={`Edit payment with ${dt.payment_method}`} title='Edit Payment' onClick={handleOpen}><FontAwesomeIcon icon={faEdit}/></button>
            <div className="modal fade" id={id} tabIndex="-1" aria-labelledby={`${id}_label`} aria-hidden="true">
                <div className="modal-dialog">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title" id={`${id}_label`}>Manage Payment</h5>
                            <button type="button" className="btn_close_modal" data-bs-dismiss="modal" aria-label="Close" ref={closeRef}><FontAwesomeIcon icon={faXmark}/></button>
                        </div>
                        <div className="modal-body text-start p-4">
                            <form onSubmit={handleSubmit}>
                                <div className="form-floating mb-3">
                                    <select className="form-select" id={`${id}_method`} value={method} onChange={(e) => setMethod(e.target.value)}>
                                        {paymentMethodTokens.map(val => <option value={val} key={val}>{val}</option>)}
                                    </select>
                                    <label htmlFor={`${id}_method`}>Method</label>
                                </div>
                                <div className="form-floating mb-3">
                                    <input type="number" className="form-control" id={`${id}_price`} placeholder="Price" required={!is_free} disabled={is_free} min={0} max={10000000} value={is_free ? 0 : price} onChange={(e) => setPrice(e.target.value)}/>
                                    <label htmlFor={`${id}_price`}>Price (Rp)</label>
                                </div>
                                <button type='submit' className='btn btn-primary w-100' disabled={isSaving}><FontAwesomeIcon icon={faFloppyDisk}/> {isSaving ? 'Saving...' : 'Save Changes'}</button>
                            </form>
                            <hr></hr>
                            <DeletePayment id={dt.id_payment} onchange={handleChanged}/>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

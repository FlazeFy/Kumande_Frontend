"use client"
import React, { useRef, useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faAngleDown, faAngleUp, faRotateBackward, faXmark } from '@fortawesome/free-solid-svg-icons'

import { getLocal } from '../../../modules/storages/local'
import { add_firestore } from '../../../modules/firebase/command'

const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

// items : the budgets of the user, newest month first
export default function PostBudget({ctx, items, onchange}) {
    //Initial variable
    const now = new Date()
    const years = Array.from({ length: 6 }, (_, idx) => now.getFullYear() - 1 + idx)
    const [month, setMonth] = useState(months[now.getMonth()])
    const [year, setYear] = useState(now.getFullYear())
    const [budgetTotal, setBudgetTotal] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const closeRef = useRef(null)
    const token = getLocal("token_key")
    const totals = items.map(dt => dt.budget_total)

    // Services
    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSaving(true)
        try {
            const data = {
                budget_total: Number(budgetTotal),
                month: month,
                year: Number(year)
            }
            data.firebase_id = await add_firestore(data, 'budget')

            await Axios.post(`${process.env.GATSBY_API_URL}/api/v1/budget/create`, JSON.stringify(data), {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                }
            })

            closeRef.current?.click()
            setBudgetTotal("")
            onchange()
            Swal.fire({
                title: "Success!",
                text: "Budget saved",
                icon: "success"
            })
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: error.response?.status === 409 ? `${month} ${year} already has a budget` : "Something went wrong!",
            })
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="modal fade" id="addBudgetModal" tabIndex="-1" aria-labelledby="addBudgetLabel" aria-hidden="true">
            <div className="modal-dialog">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title" id="addBudgetLabel">Add Budget</h5>
                        <button type="button" className="btn_close_modal" data-bs-dismiss="modal" aria-label="Close" ref={closeRef}><FontAwesomeIcon icon={faXmark}/></button>
                    </div>
                    <form className="modal-body p-4" onSubmit={handleSubmit}>
                        <div className='row'>
                            <div className='col'>
                                <div className="form-floating mb-3">
                                    <select className="form-select" id={`${ctx}_year`} value={year} onChange={(e)=>setYear(e.target.value)}>
                                        {years.map(dt => <option value={dt} key={`year_${dt}`}>{dt}</option>)}
                                    </select>
                                    <label htmlFor={`${ctx}_year`}>Year</label>
                                </div>
                            </div>
                            <div className='col'>
                                <div className="form-floating mb-3">
                                    <select className="form-select" id={`${ctx}_month`} value={month} onChange={(e)=>setMonth(e.target.value)}>
                                        {months.map(dt => <option value={dt} key={`month_${dt}`}>{dt}</option>)}
                                    </select>
                                    <label htmlFor={`${ctx}_month`}>Month</label>
                                </div>
                            </div>
                        </div>
                        <div className="form-floating">
                            <input type="number" className="form-control" id={`${ctx}_total`} placeholder="Budget" value={budgetTotal} onChange={(e)=>setBudgetTotal(e.target.value)} min={1} required></input>
                            <label htmlFor={`${ctx}_total`}>Budget (Rp.)</label>
                        </div>
                        {
                            totals.length > 0 &&
                                <div className='d-flex flex-wrap gap-2 mt-3' style={{fontSize:"var(--textMD)"}}>
                                    <button type='button' className='btn btn-light' onClick={() => setBudgetTotal(Math.min(...totals))}><FontAwesomeIcon icon={faAngleDown}/> Smallest Budget</button>
                                    <button type='button' className='btn btn-light' onClick={() => setBudgetTotal(Math.max(...totals))}><FontAwesomeIcon icon={faAngleUp}/> Largest Budget</button>
                                    <button type='button' className='btn btn-light' onClick={() => setBudgetTotal(totals[0])}><FontAwesomeIcon icon={faRotateBackward}/> Last Budget</button>
                                </div>
                        }
                        <button type='submit' className="btn btn-primary w-100 mt-3" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Budget'}</button>
                    </form>
                </div>
            </div>
        </div>
    )
}

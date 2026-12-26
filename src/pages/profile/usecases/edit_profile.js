import React, { useState } from 'react'
import Axios from 'axios'
import Swal from 'sweetalert2'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faFloppyDisk } from '@fortawesome/free-solid-svg-icons'

import { getLocal, storeLocal } from '../../../modules/storages/local'
import { getAge } from '../../../modules/helpers/generator'
import { getToday } from '../../../modules/helpers/haid'

export default function EditProfile({ctx, data, onchange}) {
    //Initial variable
    const [fullname, setFullname] = useState(data.fullname ?? "")
    const [email, setEmail] = useState(data.email ?? "")
    const [gender, setGender] = useState(data.gender ?? "")
    const [born_at, setBornAt] = useState(data.born_at?.slice(0, 10) ?? "")
    const [isSaving, setIsSaving] = useState(false)

    // Services
    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsSaving(true)
        try {
            await Axios.put(`${process.env.GATSBY_API_URL}/api/v1/user/edit`, JSON.stringify({
                fullname: fullname.trim(),
                email: email.trim(),
                gender: gender,
                born_at: born_at || null
            }), {
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getLocal("token_key")}`,
                }
            })
            storeLocal("navbar_name", fullname.trim())
            onchange()
            Swal.fire({
                title: "Success!",
                text: "Profile updated",
                icon: "success"
            })
        } catch (error) {
            // The API sends the reasons per field
            const reason = error.response?.status === 422 && Object.values(error.response.data?.result ?? {}).flat()[0]
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: reason || "Something went wrong!",
            })
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <section className='page-panel'>
            <h2 className='card-title mb-3'>My Data</h2>
            <form onSubmit={handleSubmit}>
                <div className="form-floating mb-3">
                    <input type="text" className="form-control" id={`${ctx}_fullname`} placeholder="Fullname" value={fullname} onChange={(e)=>setFullname(e.target.value)} minLength={2} maxLength={50} autoComplete="name" required></input>
                    <label htmlFor={`${ctx}_fullname`}>Fullname</label>
                </div>
                <div className="form-floating mb-3">
                    <input type="email" className="form-control" id={`${ctx}_email`} placeholder="Email" value={email} onChange={(e)=>setEmail(e.target.value)} autoComplete="email" required></input>
                    <label htmlFor={`${ctx}_email`}>Email</label>
                </div>
                <div className='profile-fields'>
                    <div className="form-floating">
                        <input type="date" className="form-control" id={`${ctx}_born_at`} placeholder="Date Born" value={born_at} onChange={(e)=>setBornAt(e.target.value)} max={getToday()} aria-describedby="age_user"></input>
                        <label htmlFor={`${ctx}_born_at`}>Date Born</label>
                    </div>
                    <div className="form-floating">
                        <select className="form-select" id={`${ctx}_gender`} value={gender} onChange={(e)=>setGender(e.target.value)} required>
                            {!gender && <option value="">---</option>}
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                        </select>
                        <label htmlFor={`${ctx}_gender`}>Gender</label>
                    </div>
                </div>
                <p className='card-caption my-3' id="age_user">{born_at ? <>Your age is <b>{getAge(born_at)}</b>.</> : 'Fill in your birth date to see your age.'} Your gender is used for the limits of your body numbers.</p>
                <button type='submit' className='btn btn-primary w-100' disabled={isSaving}><FontAwesomeIcon icon={faFloppyDisk}/> {isSaving ? 'Saving...' : 'Save Changes'}</button>
            </form>
        </section>
    )
}

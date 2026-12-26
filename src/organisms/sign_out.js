"use client"
import React from 'react'

// Molecules
import ComponentModal from '../molecules/modal'

// Other library
import Axios from 'axios'
import Swal from 'sweetalert2'

import { forceLogin } from '../modules/helpers/auth'
import { clearLocal, getLocal } from '../modules/storages/local'

export default function ComponentSignOut() {
    const keyToken = getLocal("token_key")

    // Services
    const handleSubmit = async (e) => {
        try {
            const response = await Axios.post(`${process.env.GATSBY_API_URL}/api/v1/logout`, null, {
                headers: {
                    Authorization: `Bearer ${keyToken}`
                }
            })
            if(response.status !== 200){
                window.location.reload(false)
                return response.data.message
            } else {
                clearLocal()
                window.location.href = '/'
            }
        } catch (error) {
            // The token is already invalid, so there is nothing left to sign out from
            if(error.response?.status === 401){
                forceLogin()
                return
            }
            Swal.fire({
                icon: "error",
                title: "Oops...",
                text: "Something went wrong!",
            })
        }
    }

    return (
        <ComponentModal id="signout_modal" title="Sign Out" on_exit={null} button_template={<></>} body={
            <>
                <p>Are you sure want to sign out from this account?</p>
                <button className="btn btn-danger w-100" onClick={handleSubmit}>Yes, sign out</button>
            </>
        }/>
    )
}
"use client"
import React from 'react'
import Axios from 'axios'
import { useState } from 'react'
import Swal from 'sweetalert2'

// Component
import { storeLocal } from '../../../modules/storages/local'
import { getErrorMessage } from '../../../modules/helpers/generator'
import ComponentForm from '../../../organisms/container_form'

export default function PostLogin() {
    //Initial variable
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")

    const [resMsgEmail, setResMsgEmail] = useState("")
    const [resMsgPassword, setResMsgPassword] = useState("")
    const [resMsgAll, setResMsgAll] = useState("")

    const builder = [
        {
            type: 'text',
            id:'email-input',
            class: 'form-control',
            label: 'Email',
            placeholder: 'Type email',
            is_required: true,
            is_obsecure: false,
            // max: 36,
            handleChange: (event) => {
                setEmail(event.target.value)
            },
            errorMsg: resMsgEmail
        },
        {
            type: 'text',
            id:'pass-input',
            class: 'form-control',
            label: 'Password',
            placeholder: 'Type password',
            is_required: true,
            is_obsecure: true,
            // max: 36,
            handleChange: (event) => {
                setPassword(event.target.value)
            },
            errorMsg: resMsgPassword
        },
        {
            type: 'submit',
            class: 'btn btn-primary',
            id:'submit-btn',
            label: 'Sign In',
            placeholder: null,
            toogle_disabled: false,
            handleClick: (event) => {
                handleSubmit(event)
            },
            errorMsg: resMsgAll
        }
    ]

    // Services
    const handleSubmit = async (e) => {
        try {
            const data = new FormData();
            data.append('email', email);
            data.append('password', password);
            
            const response = await Axios.post(`${process.env.GATSBY_API_URL}/api/v1/login`, data, {
                headers: {
                  'Content-Type': 'multipart/form-data'
                }
            })
            if(response.status === 200){
                storeLocal('token_key', response.data.token)
                window.location.href = '/dashboard'
            }
        } catch (error) {
            if (error.response) {
                const statusCode = error.response.status
                
                // if(statusCode === 401 || statusCode === 422){
                //     let msg = ''
                //     if(statusCode === 401){
                //         msg = error.response.data.message
                //     } else {
                //         msg = getErrorMessage(error.response.data.result)
                //     }

                //     Swal.fire({
                //         title: 'Error!',
                //         text: msg,
                //         icon: 'error',
                //     });
                //     setResMsgAll(error.response.message)
                // }
                Swal.fire({
                    title: 'Error!',
                    html: `<div class='err-handler' id='login-failed-msg'><b>Validation failed</b> : <div class='text-secondary' style='font-size:var(--textLG);'>${getErrorMessage(error.response.data.message)}</div></div>`,
                    icon: 'error',
                })
            } else {
                Swal.fire({
                    title: 'Error!',
                    text: `Error: ${error.message}`,
                    icon: 'error',
                });
                
                setResMsgAll(`Error: ${error.message}`)
            }
            setResMsgAll(error)
        }
    }

    return (
        <div className='login-box'>
            <h1>Welcome back</h1>
            <p>Make food scheduling, analyze it, track it, and choose your meals for tomorrow.</p>
            {/* The form lets Enter press the submit button, handleSubmit does the rest */}
            <form onSubmit={(e) => e.preventDefault()}>
                <ComponentForm type={"single-line"} props={builder} />
            </form>
        </div>
    )
}
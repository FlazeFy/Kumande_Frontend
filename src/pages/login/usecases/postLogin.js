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
    const [username, setUsername] = useState("")
    const [password, setPassword] = useState("")

    const [resMsgUsername, setResMsgUsername] = useState("")
    const [resMsgPassword, setResMsgPassword] = useState("")
    const [resMsgAll, setResMsgAll] = useState("")

    const builder = [
        {
            type: 'text',
            id:'username-input',
            class: 'form-control',
            label: 'Email or Username',
            placeholder: 'Type email or username',
            is_required: true,
            is_obsecure: false,
            // max: 36,
            handleChange: (event) => {
                setUsername(event.target.value)
            },
            errorMsg: resMsgUsername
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

    const showError = (msg) => {
        Swal.fire({
            title: 'Error!',
            html: `<div class='err-handler' id='login-failed-msg'>${msg}</div>`,
            icon: 'error',
        })
        setResMsgAll(msg)
    }

    // Services
    const handleSubmit = async (e) => {
        setResMsgUsername("")
        setResMsgPassword("")
        setResMsgAll("")

        try {
            const data = new FormData();
            data.append('username', username.trim());
            data.append('password', password);
            
            const response = await Axios.post(`${process.env.GATSBY_API_URL}/api/v1/login`, data, {
                headers: {
                  'Content-Type': 'multipart/form-data'
                }
            })
            const { role, result, token } = response.data

            if(role === 'admin'){
                // This app has no admin pages
                showError('Admin accounts must use the admin app')
            } else if(role !== 'user' || !token){
                showError('Something went wrong. The server gave an invalid login response')
            } else {
                storeLocal('token_key', token)
                storeLocal('username_key', result.username)
                storeLocal('role_key', role)
                window.location.href = '/dashboard'
            }
        } catch (error) {
            const message = error.response?.data?.message

            if(error.response?.status === 422 && message && typeof message === 'object'){
                setResMsgUsername(message.username?.join(' ') ?? "")
                setResMsgPassword(message.password?.join(' ') ?? "")
            } else if(error.response){
                showError(getErrorMessage(message))
            } else {
                showError(`Error: ${error.message}`)
            }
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
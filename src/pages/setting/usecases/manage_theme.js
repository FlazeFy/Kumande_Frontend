"use client"
import React, { useState } from 'react'
import { getTheme, storeTheme } from '../../../modules/helpers/theme'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMoon, faSun } from '@fortawesome/free-solid-svg-icons'

export default function ManageTheme() {
    //Initial variable
    const [isDark, setIsDark] = useState(getTheme() === 'dark')

    const handleChange = (e) => {
        const is_dark = e.target.checked
        storeTheme(is_dark ? 'dark' : 'light')
        setIsDark(is_dark)
    }

    return (
        <section className='card-box setting-card'>
            <h2 className='card-title'>Appearance</h2>
            <label className='setting-row' htmlFor='theme-switch'>
                <span className='card-icon' aria-hidden='true'><FontAwesomeIcon icon={isDark ? faMoon : faSun}/></span>
                <span className='setting-text'>
                    <b>Dark mode</b>
                    <span className='card-caption' id='theme-help'>Light text on a dark background. Saved on this device only.</span>
                </span>
                <span className='form-check form-switch'>
                    <input type='checkbox' role='switch' className='form-check-input' id='theme-switch' aria-label='Dark mode' aria-describedby='theme-help' checked={isDark} onChange={handleChange}/>
                </span>
            </label>
        </section>
    )
}

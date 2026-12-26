"use client"
import React, { useEffect, useState } from "react"

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBars, faBell, faBriefcaseMedical, faCalendar, faChartSimple, faChevronDown, faClockRotateLeft, faGear, faHashtag, faKitchenSet, faList, faMap, faMoneyBill, faPhotoFilm, faRightFromBracket, faTableColumns, faUser, faXmark } from "@fortawesome/free-solid-svg-icons"

// Atoms
import ComponentButton from "../atoms/button"

// Modules
import { getSingleData } from "../modules/helpers/converter"
import { getLocal, storeLocal } from "../modules/storages/local"

// Organisms
import ComponentSignOut from "./sign_out"

const main_menu = [
    { url: 'dashboard', icon: faTableColumns, button_name: 'Dashboard' },
    { url: 'history', icon: faClockRotateLeft, button_name: 'History' },
    { url: 'list', icon: faList, button_name: 'Lists' },
    { url: 'budget', icon: faMoneyBill, button_name: 'Budget' },
    { url: 'schedule', icon: faCalendar, button_name: 'Schedule' },
    { url: 'medstory/mybody', icon: faBriefcaseMedical, button_name: 'MedStory' }
]

// is_soon : the page doesn't exist yet
const more_menu = [
    { label_menu: 'Insight' },
    { url: 'stats', icon: faChartSimple, button_name: 'Statistics' },
    { url: 'tag', icon: faHashtag, button_name: 'Tags' },
    { label_menu: 'PinMarker' },
    { url: 'maps', icon: faMap, button_name: 'Maps' },
    { url: 'gallery', icon: faPhotoFilm, button_name: 'Gallery', is_soon: true },
    { label_menu: 'Culineira' },
    { url: 'kitchen', icon: faKitchenSet, button_name: 'Kitchen', is_soon: true },
    { label_menu: 'App' },
    { url: 'setting', icon: faGear, button_name: 'Settings' }
]

export default function ComponentTopNavbar({active}) {
    const [isOpen, setIsOpen] = useState(false)
    const [name, setName] = useState("")
    const [isLoaded, setIsLoaded] = useState(false)
    const is_more_active = more_menu.some(dt => dt.url === active)

    useEffect(() => {
        const token = getLocal("token_key")
        const cached = getLocal("navbar_name")

        if(cached){
            setName(cached)
        } else if(token) {
            // The greeting is optional, so a failed fetch stays silent
            fetch(`${process.env.GATSBY_API_URL}/api/v1/user`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
            .then(res => res.json())
            .then(result => {
                const user = getSingleData(result.data)
                if(user && user.fullname){
                    storeLocal("navbar_name", user.fullname)
                    setName(user.fullname)
                }
            })
            .catch(() => {})
            .finally(() => setIsLoaded(true))
        } else {
            setIsLoaded(true)
        }
    }, [])

    return (
        <>
            <header className="topbar">
                <nav className="topbar-inner" aria-label="Main menu">
                    <a className="topbar-brand" href="/dashboard">
                        <img src="/logo.png" alt=""/> Kumande
                    </a>
                    <ul className={isOpen ? "topbar-menu is-open" : "topbar-menu"} id="topbar_menu">
                        {
                            main_menu.map(dt => (
                                <ComponentButton key={dt.url} url={dt.url} icon={<FontAwesomeIcon icon={dt.icon}/>} button_name={dt.button_name} button_type="menu" active={active}/>
                            ))
                        }
                        <li className="dropdown">
                            <button className={is_more_active ? "topbar-more active" : "topbar-more"} data-bs-toggle="dropdown" aria-expanded="false">
                                More <FontAwesomeIcon icon={faChevronDown} size="xs"/>
                            </button>
                            <ul className="dropdown-menu dropdown-menu-end">
                                {
                                    more_menu.map(dt => {
                                        const icon = <FontAwesomeIcon icon={dt.icon} fixedWidth/>

                                        if('label_menu' in dt){
                                            return <li key={dt.label_menu} className="dropdown-header">{dt.label_menu}</li>
                                        } else if(dt.is_soon){
                                            return (
                                                <li key={dt.url}>
                                                    <span className="dropdown-item is-soon" id={`${dt.url}_menu_nav_btn`}>{icon} {dt.button_name} <span className="label-soon">Soon</span></span>
                                                </li>
                                            )
                                        }
                                        return <ComponentButton key={dt.url} url={dt.url} icon={icon} button_name={dt.button_name} button_type="menu" active={active}/>
                                    })
                                }
                            </ul>
                        </li>
                    </ul>
                    <div className="topbar-side">
                        <span className="topbar-hello">{name ? `Hello, ${name.split(' ')[0]}` : isLoaded ? 'Hello!' : <i className="bone is-on-canvas" style={{width: 96, height: 14}}/>}</span>
                        <a className="topbar-round topbar-bell" href="/medstory/reminder" aria-label="Reminder" title="Reminder"><FontAwesomeIcon icon={faBell}/></a>
                        <div className="dropdown">
                            <button className="topbar-round avatar" data-bs-toggle="dropdown" aria-expanded="false" aria-label="My account">
                                {name ? name.charAt(0).toUpperCase() : <FontAwesomeIcon icon={faUser}/>}
                            </button>
                            <ul className="dropdown-menu dropdown-menu-end">
                                <ComponentButton url="profile" icon={<FontAwesomeIcon icon={faUser} fixedWidth/>} button_name="Profile" button_type="menu" active={active}/>
                                <li>
                                    <ComponentButton button_type="modal" class="dropdown-item" target="signout_modal" icon={<FontAwesomeIcon icon={faRightFromBracket} fixedWidth/>} button_name="Sign Out"/>
                                </li>
                            </ul>
                        </div>
                        <button className="topbar-round topbar-toggle" onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen} aria-controls="topbar_menu" aria-label="Toggle menu">
                            <FontAwesomeIcon icon={isOpen ? faXmark : faBars}/>
                        </button>
                    </div>
                </nav>
            </header>
            {/* Outside the sticky header, or the modal is stuck behind its own backdrop */}
            <ComponentSignOut/>
        </>
    )
}

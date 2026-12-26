import React, { useEffect, useRef } from "react"
import ComponentButton from "../atoms/button"

export default function ComponentMedstorySubNav({active}) {
    const navRef = useRef(null)

    // On a phone the menu scrolls sideways. Only the menu moves, and not the page like with scrollIntoView
    useEffect(() => {
        const showActive = () => {
            const nav = navRef.current
            const link = nav?.querySelector('.active')
            if(link) nav.scrollLeft += link.getBoundingClientRect().left - nav.getBoundingClientRect().left - (nav.clientWidth - link.offsetWidth) / 2
        }
        showActive()
        // The names get wider when the font arrives
        document.fonts?.ready.then(showActive)
    }, [active])

    return  (
        <nav className="nav nav-sub" ref={navRef} aria-label="MedStory menu">
            <ComponentButton button_type="submenu" active={active} url="/medstory/mybody" button_name="My Body"/>
            <ComponentButton button_type="submenu" active={active} url="/medstory/allergic" button_name="Allergic"/>
            <ComponentButton button_type="submenu" active={active} url="/medstory/reminder" button_name="Reminder"/>
            <ComponentButton button_type="submenu" active={active} url="/medstory/smartdoc" button_name="SmartDoc"/>
            <ComponentButton button_type="submenu" active={active} url="/medstory/haid" button_name="Haid Monitoring"/>
            <ComponentButton button_type="submenu" active={active} url="/medstory/symptom" button_name="Symptoms"/>
        </nav>
    )
}
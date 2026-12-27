import React, { useEffect, useRef } from "react"
import ComponentButton from "../atoms/button"

/**
 * The menu between the pages of one group, like MedStory and Workout
 * @param {Object} props - The props object
 * @param {string} props.active - Last part of the url of the page that is open
 * @param {string} props.label - Name of the menu for a screen reader
 * @param {Array} props.items - { url, name }
 *
 * @returns {React.Element}
 */
export default function ComponentSubNav({active, label, items}) {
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

    return (
        <nav className="nav nav-sub" ref={navRef} aria-label={label}>
            {items.map(dt => <ComponentButton key={dt.url} button_type="submenu" active={active} url={dt.url} button_name={dt.name}/>)}
        </nav>
    )
}

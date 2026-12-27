"use client"
import React, { useEffect, useRef, useState } from "react"
import { createRoot } from "react-dom/client"

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faXmark } from "@fortawesome/free-solid-svg-icons"

// Atoms
import ComponentMascot, { mascot_name } from "../atoms/mascot"

// Modules
import { getCachedGuide, loadGuide } from "../modules/assistant/load_guide"
import { matchGuide, normalizePath } from "../modules/assistant/match_guide"
import { clampPosition, getDefaultPosition, placeBubble } from "../modules/assistant/position"
import { getLocal, storeLocal } from "../modules/storages/local"

const drag_distance = 6
const key_step = 24
// The zoom buttons of Google Maps are in the same corner, and on a phone the send button of the chat
const default_bottom = { '/maps': 130, '/chat': 170 }
// Ask SmartDoc is in that corner on every MedStory page, from the width where it is a column in smartdoc.css
// On the create account page it is the form, from the width where login.css puts it on the right
const isLeft = (path) => (path.startsWith('/medstory/') && window.innerWidth >= 1200) || (path === '/register' && window.innerWidth >= 900)
const arrow_keys = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

const warn = (error) => console.warn('The assistant is hidden :', error)

const getWindow = () => ({ width: document.documentElement.clientWidth, height: window.innerHeight })

// Admins can't sign in here, so a token always belongs to a user
const getRole = () => getLocal('token_key') ? 'user' : 'guest'

const getSavedPosition = () => {
    try {
        const { x, y } = JSON.parse(getLocal('assistant_position'))
        return Number.isFinite(x) && Number.isFinite(y) ? { x, y } : null
    } catch (error) {
        return null
    }
}

// Every MedStory page has the same heading, its menu knows the real name
const getPageName = () => 
    (document.querySelector('.nav-sub .active') ?? document.querySelector('.page-head h1'))?.textContent.trim()
        || document.title.split(' - ')[0].replace(/ Page$/, '')

// "Press **Save**" becomes [{ text: 'Press ' }, { text: 'Save', is_bold: true }]
const getSegments = (text) => text.split('**').map((dt, idx) => ({ text: dt, is_bold: idx % 2 === 1 })).filter(dt => dt.text)
const getLength = (segments) => segments.reduce((total, dt) => total + dt.text.length, 0)

// The full text is always there, only invisible. The bubble keeps its size while typing, and a screen reader reads whole sentences
const TypedText = ({segments, shown}) => {
    let start = 0

    return segments.map((dt, idx) => {
        const cut = Math.max(0, Math.min(dt.text.length, shown - start))
        const Tag = dt.is_bold ? 'b' : 'span'
        start += dt.text.length

        return <Tag key={idx}>{dt.text.slice(0, cut)}{cut < dt.text.length && <span className="is-untyped">{dt.text.slice(cut)}</span>}</Tag>
    })
}

const Bubble = ({guide, place, onpose, onclose}) => {
    const [pageName, setPageName] = useState(getPageName)
    const [shown, setShown] = useState(-1)
    const bodyRef = useRef(null)
    const parts = [guide.intro, ...guide.tips].map(getSegments)
    const total = parts.reduce((sum, dt) => sum + getLength(dt), 0)
    const pose = shown < 0 ? 'thinking' : shown < total ? 'talking' : 'happy'

    useEffect(() => bodyRef.current.focus({ preventScroll: true }), [])

    useEffect(() => onpose(pose), [pose, onpose])

    // First a short "thinking ...", then a few letters at a time
    useEffect(() => {
        const is_still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        let interval

        setShown(is_still ? total : -1)
        const timeout = setTimeout(() => {
            // After a route change the new page needs a moment to set its title
            setPageName(getPageName())
            if(is_still) return
            setShown(val => Math.max(val, 0))
            interval = setInterval(() => setShown(val => {
                if(val >= total) clearInterval(interval)
                return Math.min(val + 3, total)
            }), 20)
        }, is_still ? 100 : 600)

        return () => {
            clearTimeout(timeout)
            clearInterval(interval)
        }
    }, [guide, total])

    const skip = () => setShown(total)
    let start = 0
    const [intro, ...tips] = parts.map(segments => {
        const part = { segments: segments, shown: shown - start }
        start += getLength(segments)
        return part
    })

    return (
        // The click is a shortcut to skip the typing, the keyboard has Enter and Space
        // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
        <div className={`assistant-bubble is-${place.side}`} style={{...place.style, '--tail': `${place.tail}px`}} id="assistant_bubble" role="dialog" aria-labelledby="assistant_title" 
            onClick={skip} onKeyDown={(e) => {
                if(shown < total && e.target === bodyRef.current && ['Enter', ' '].includes(e.key)){
                    e.preventDefault()
                    skip()
                }
            }}>
            <header>
                <p id="assistant_title"><b>{mascot_name}</b> <span>{pageName}</span></p>
                <button type="button" className="topbar-round" onClick={onclose} aria-label="Close"><FontAwesomeIcon icon={faXmark}/></button>
            </header>
            {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
            <div className="assistant-body" ref={bodyRef} tabIndex={0} aria-live="polite" role="group" aria-labelledby="assistant_title">
                {
                    shown < 0 ?
                        <p className="assistant-dots"><span className="visually-hidden">Thinking</span><i/><i/><i/></p>
                    :
                        <>
                            <p><TypedText {...intro}/></p>
                            <ul>
                                {tips.map((dt, idx) => <li key={idx} className={dt.shown > 0 ? '' : 'is-waiting'}><TypedText {...dt}/></li>)}
                            </ul>
                        </>
                }
            </div>
        </div>
    )
}

function ComponentAssistant() {
    const [rows, setRows] = useState(getCachedGuide)
    const [path, setPath] = useState(() => normalizePath(window.location.pathname))
    // The spot the user chose. The button may be drawn elsewhere while the window is too small for it
    const [saved, setSaved] = useState(getSavedPosition)
    const [view, setView] = useState(getWindow)
    const [isOpen, setIsOpen] = useState(false)
    const [isDragging, setIsDragging] = useState(false)
    const [isHint, setIsHint] = useState(false)
    const [pose, setPose] = useState('idle')
    const rootRef = useRef(null)
    const buttonRef = useRef(null)
    const drag = useRef(null)
    const isDragged = useRef(false)

    const guide = React.useMemo(() => rows ? matchGuide(rows, path, getRole()) : null, [rows, path])
    const is_shown = guide !== null
    const position = saved ? clampPosition(saved, view) : getDefaultPosition(view, default_bottom[path], isLeft(path))

    useEffect(() => {
        let is_mounted = true
        loadGuide().then(result => is_mounted && setRows(result)).catch(warn)
        return () => { is_mounted = false }
    }, [path])

    useEffect(() => {
        const handleResize = () => setView(getWindow())
        // After the router is done, it may not be interrupted by this component
        const handleRoute = () => setTimeout(() => setPath(normalizePath(window.location.pathname)), 0)
        const originals = ['pushState', 'replaceState'].map(name => [name, window.history[name]])

        originals.forEach(([name, original]) => {
            window.history[name] = function(...args) {
                const result = original.apply(this, args)
                handleRoute()
                return result
            }
        })
        window.addEventListener('popstate', handleRoute)
        window.addEventListener('resize', handleResize)

        return () => {
            originals.forEach(([name, original]) => { window.history[name] = original })
            window.removeEventListener('popstate', handleRoute)
            window.removeEventListener('resize', handleResize)
        }
    }, [])

    // First visit. It only counts after a moment, a guest on a protected page is sent to the login page before they can read it
    useEffect(() => {
        if(!is_shown || getLocal('assistant_is_greeted') !== null) return

        setIsHint(true)
        const timeout_seen = setTimeout(() => storeLocal('assistant_is_greeted', 'true'), 1500)
        const timeout_hide = setTimeout(() => setIsHint(false), 7000)

        return () => {
            clearTimeout(timeout_seen)
            clearTimeout(timeout_hide)
        }
    }, [is_shown])

    useEffect(() => {
        if(!isOpen) return

        const handleKey = (e) => {
            if(e.key !== 'Escape') return
            setIsOpen(false)
            buttonRef.current?.focus()
        }
        // The click comes after the focus moved, so a field that was clicked keeps it. A click on plain text focuses the wrapper of Gatsby
        const handleClick = (e) => {
            if(rootRef.current?.contains(e.target)) return
            const is_focus_lost = document.activeElement.matches('body, #gatsby-focus-wrapper') || rootRef.current?.contains(document.activeElement)
            setIsOpen(false)
            if(is_focus_lost) buttonRef.current?.focus({ preventScroll: true })
        }
        document.addEventListener('keydown', handleKey)
        document.addEventListener('click', handleClick, true)

        return () => {
            document.removeEventListener('keydown', handleKey)
            document.removeEventListener('click', handleClick, true)
        }
    }, [isOpen])

    if(!is_shown) return null

    const savePosition = (val) => {
        setSaved(val)
        storeLocal('assistant_position', JSON.stringify(val))
    }

    const handleDown = (e) => {
        isDragged.current = false
        if(e.button !== 0) return
        drag.current = { x: e.clientX, y: e.clientY, from: position }
        e.currentTarget.setPointerCapture(e.pointerId)
    }

    const getDragged = (e) => clampPosition({
        x: drag.current.from.x + e.clientX - drag.current.x, 
        y: drag.current.from.y + e.clientY - drag.current.y
    }, view)

    const handleMove = (e) => {
        if(!drag.current) return
        if(!isDragged.current && Math.hypot(e.clientX - drag.current.x, e.clientY - drag.current.y) < drag_distance) return

        isDragged.current = true
        setIsDragging(true)
        setIsHint(false)
        setSaved(getDragged(e))
    }

    const handleUp = (e) => {
        if(drag.current && isDragged.current) savePosition(getDragged(e))
        drag.current = null
        setIsDragging(false)
    }

    // The browser took over the touch, so the button goes back
    const handleCancel = () => {
        if(drag.current && isDragged.current) setSaved(getSavedPosition())
        drag.current = null
        setIsDragging(false)
    }

    const handleClick = (e) => {
        // A drag ends with a click too. A click from the keyboard has no detail
        if(isDragged.current && e.detail !== 0) return

        storeLocal('assistant_is_greeted', 'true')
        setIsHint(false)
        setIsOpen(!isOpen)
    }

    const handleKeyDown = (e) => {
        const step = arrow_keys[e.key]
        if(!step) return

        e.preventDefault()
        savePosition(clampPosition({ x: position.x + step[0] * key_step, y: position.y + step[1] * key_step }, view))
    }

    return (
        <div className="assistant" ref={rootRef}>
            <button type="button" className={isDragging ? "assistant-button is-dragging" : "assistant-button"} ref={buttonRef} style={{left: position.x, top: position.y}}
                aria-label={`${mascot_name}, help for this page`} aria-expanded={isOpen} aria-haspopup="dialog" aria-controls={isOpen ? "assistant_bubble" : undefined}
                onPointerDown={handleDown} onPointerMove={handleMove} onPointerUp={handleUp} onPointerCancel={handleCancel} onClick={handleClick} onKeyDown={handleKeyDown}>
                <ComponentMascot pose={isOpen ? pose : isHint ? 'waving' : 'idle'}/>
            </button>
            {
                isHint && !isOpen &&
                    <p className="assistant-hint" role="status" style={{
                        top: position.y + 14, 
                        ...(position.x > view.width / 2 ? { right: view.width - position.x + 10 } : { left: position.x + 74 })
                    }}>Hi! Tap me for help</p>
            }
            {
                isOpen && 
                    <Bubble guide={guide} place={placeBubble(position, view)} onpose={setPose} onclose={() => {
                        setIsOpen(false)
                        buttonRef.current?.focus()
                    }}/>
            }
        </div>
    )
}

class AssistantBoundary extends React.Component {
    state = { is_error: false }

    static getDerivedStateFromError() {
        return { is_error: true }
    }

    componentDidCatch(error) {
        warn(error)
    }

    render() {
        return this.state.is_error ? null : this.props.children
    }
}

// The assistant has its own React root next to the page, so no error in here can take the page down
export const mountAssistant = () => {
    const is_embed = window.self !== window.top
    if(is_embed || document.getElementById('assistant_root')) return

    const container = document.createElement('div')
    container.id = 'assistant_root'
    document.body.appendChild(container)
    createRoot(container).render(<AssistantBoundary><ComponentAssistant/></AssistantBoundary>)
}

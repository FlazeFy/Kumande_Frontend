import React, { useEffect, useState } from "react"
import ComponentLoading from "../atoms/loading"
import { checkToken, forceLogin } from "../modules/helpers/auth"
import { getLocal } from "../modules/storages/local"
import ComponentTopNavbar from "./top_navbar"

// onready : for a page that fetches its own data, called once when the token is checked and the page may be shown
export default function ComponentPageLayout({active, title, caption, action, is_bleed, onready, children}) {
    const [isAllowed, setIsAllowed] = useState(false)

    // Only on mount. Pages that switch between error, loading, and content keep the same layout mounted
    useEffect(() => {
        let is_mounted = true

        checkToken().then(is_allowed => {
            if(!is_mounted || !is_allowed) return
            setIsAllowed(true)
            if(onready) onready()
        })

        // The back button can restore an old page from memory, without mounting it again
        const handlePageShow = (e) => {
            if(e.persisted && !getLocal('token_key')){
                setIsAllowed(false)
                forceLogin()
            }
        }
        window.addEventListener('pageshow', handlePageShow)

        return () => {
            is_mounted = false
            window.removeEventListener('pageshow', handlePageShow)
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    return (
        <>
            <ComponentTopNavbar active={active}/>
            <main className="app-shell">
                <div id="content" className={is_bleed ? "is-bleed" : ""}>
                    {
                        title &&
                            <div className="page-head">
                                <div>
                                    <h1>{title}</h1>
                                    {caption && <p>{caption}</p>}
                                </div>
                                {action && isAllowed && <div className="page-action">{action}</div>}
                            </div>
                    }
                    <div id="content-body">{isAllowed ? children : <ComponentLoading/>}</div>
                </div>
            </main>
        </>
    )
}

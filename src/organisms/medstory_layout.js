"use client"
import React, { useEffect, useRef, useState } from "react"
import useSmartDoc from "../modules/smartdoc/use_smart_doc"
import ComponentAskSmartDoc from "./ask_smartdoc"
import ComponentMedstorySubNav from "./medstory_subnav"

// Loads the findings for the pages that don't have them. A new version means the user changed something on the page,
// and the AI must not explain the numbers from before that
const AskWithFindings = ({version}) => {
    const doc = useSmartDoc()
    const [isRefreshing, setIsRefreshing] = useState(false)
    const refreshRef = useRef(null)
    const versionRef = useRef(version)
    refreshRef.current = doc.refresh

    useEffect(() => {
        if(versionRef.current === version) return
        versionRef.current = version
        let is_active = true
        setIsRefreshing(true)
        refreshRef.current().finally(() => is_active && setIsRefreshing(false))

        return () => {
            is_active = false
        }
    }, [version])

    return <ComponentAskSmartDoc doc={doc} is_refreshing={isRefreshing}/>
}

/**
 * Every MedStory page : the menu, the page on the left, and Ask SmartDoc on the right. The right column stays in view while scrolling
 *
 * @param {string} props.active - The page in the menu
 * @param {Object} props.doc - Result of useSmartDoc, for a page that already loaded it
 * @param {React.Element} props.side - A small card above Ask SmartDoc, that stays in view with it. On a small screen it comes before the page
 * @param {number} props.version - Raise it after a change of body, allergy, or haid data, so the findings are loaded again
 */
export default function ComponentMedstoryLayout({active, doc, side, version, children}) {
    return (
        <>
            <ComponentMedstorySubNav active={active}/>
            <div className="medstory-grid">
                <div className="medstory-main">{children}</div>
                <aside className={side ? "medstory-side is-shared" : "medstory-side"} aria-label={side ? "Overview and Ask SmartDoc" : "Ask SmartDoc"}>
                    {side}
                    {doc ? <ComponentAskSmartDoc doc={doc}/> : <AskWithFindings version={version}/>}
                </aside>
            </div>
        </>
    )
}

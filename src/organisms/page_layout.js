import React from "react"
import ComponentTopNavbar from "./top_navbar"

export default function ComponentPageLayout({active, title, caption, action, is_bleed, children}) {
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
                                {action && <div className="page-action">{action}</div>}
                            </div>
                    }
                    <div id="content-body">{children}</div>
                </div>
            </main>
        </>
    )
}

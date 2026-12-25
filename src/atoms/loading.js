import React from "react"

/**
 * This component renders a placeholder while the data is still being fetched
 *
 * @component
 * @example
 * ```jsx
 * <ComponentLoading/>
 * ```
 * 
 * @returns {React.Element}
 */
export default function ComponentLoading() {
    return (
        <div className="loading-box" role="status" aria-label="Loading">
            <span/>
            <span/>
            <span/>
        </div>
    )
}

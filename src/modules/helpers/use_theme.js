import { useEffect, useState } from 'react'
import { getTheme } from './theme'

// For what can't use the CSS variables, like a chart. Changes when the user picks another mode, also in another tab
export default function useTheme() {
    const [theme, setTheme] = useState(getTheme)

    useEffect(() => {
        const observer = new MutationObserver(() => setTheme(getTheme()))
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-bs-theme'] })
        return () => observer.disconnect()
    }, [])

    return theme
}

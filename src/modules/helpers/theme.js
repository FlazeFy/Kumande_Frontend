import { getLocal, storeLocal } from '../storages/local'

// It starts with setting_, so it survives a sign out
const theme_key = 'setting_theme'

export const getTheme = () => getLocal(theme_key) === 'dark' ? 'dark' : 'light'

// Bootstrap reads the same attribute
export const applyTheme = () => document.documentElement.setAttribute('data-bs-theme', getTheme())

export const storeTheme = (theme) => {
    storeLocal(theme_key, theme)
    applyTheme()
}

// Runs in the head, before the first paint. Without it a dark page is white for a moment
export const theme_script = `try{if(localStorage.getItem('${theme_key}')==='dark')document.documentElement.setAttribute('data-bs-theme','dark')}catch(e){}`

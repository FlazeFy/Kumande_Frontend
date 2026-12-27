export const storeLocal = (name,val) => {
    try {
        let res
        if (Array.isArray(val)) {
            res = JSON.stringify(val)
        } else {
            if(val == null){
                res = val
            } else {
                res = val.trim()
            }
        }
        localStorage.setItem(name, res)
    } catch (error) {
        throw error
    }
}

export const getLocal = (name) => {
    // There is no localStorage while the production build renders the HTML
    if(typeof localStorage === 'undefined') return null

    try {
        return localStorage.getItem(name)
    } catch (error) {
        throw error
    }
}

// Removes the data of the account. The spot of the mascot and the settings belong to the device, so they stay
export const clearLocal = () => {
    // The chat of this tab, see modules/chat/chat.js
    sessionStorage.removeItem('chat_sess')
    Object.keys(localStorage).filter(name => !name.startsWith('assistant_') && !name.startsWith('setting_')).forEach(name => localStorage.removeItem(name))
}

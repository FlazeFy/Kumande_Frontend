import { clearLocal, getLocal, storeLocal } from "../storages/local"

export const isLogged = (logval, outval) => {
    try {
        if(getLocal('username_key') != null && getLocal('token_key') != null){
            return logval
        } else {
            return outval
        }
    } catch (error) {
        throw error
    }
}

// After signing in or creating an account. This app has no admin pages, so the role is always user
export const saveLogin = ({ result, token }) => {
    storeLocal('token_key', token)
    storeLocal('username_key', result.username)
    storeLocal('role_key', 'user')
    window.location.href = '/dashboard'
}

// Cached data of the old account must go too. Replace, so the back button does not return to the protected page
export const forceLogin = () => {
    clearLocal()
    window.location.replace('/login')
}

// Returns true if the page may be shown. Only 401 means the token is invalid, any other failure must not sign the user out
export const checkToken = async () => {
    const token = getLocal('token_key')

    if(!token){
        forceLogin()
        return false
    }

    try {
        const response = await fetch(`${process.env.GATSBY_API_URL}/api/v1/auth/check`, {
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${token}`
            }
        })
        const is_invalid = response.status === 401
        // This app has no admin pages
        const is_other_role = response.status === 200 && (await response.json()).data?.role !== 'user'

        if(is_invalid || is_other_role){
            forceLogin()
            return false
        }
        return true
    } catch (error) {
        return true
    }
}

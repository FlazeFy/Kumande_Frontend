import consumeTimeTokens from '../../design_token/variable/consume_time'

export const ucFirstChar = (val) => {
    try {
        return val.charAt(0).toUpperCase() + val.slice(1)
    } catch (error) {
        throw error
    }
}

export const ucFirstWord = (val) => {
    try {
        const words = val.split(' ')
        const caps = words.map(wd => {
            return wd.charAt(0).toUpperCase() + wd.slice(1)
        });
        const res = caps.join(' ')

        return res
    } catch (error) {
        throw error
    }
}

export const getCleanTitleFromCtx = (val) => {
    try {
        const newVal = val.replaceAll('_', ' ')
        const cap = newVal.split(" ").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ")
        
        return cap
    } catch (error) {
        throw error
    }
}

export const convertDatetime = (val, type) => {
    try {
        if(val){
            const result = new Date(val)
    
            if (type === "full") {
                const now = new Date(Date.now())
                const yesterday = new Date()
                const tomorrow = new Date()
                yesterday.setDate(yesterday.getDate() - 1)
                tomorrow.setDate(tomorrow.getDate() + 1)
                
                if (result.toDateString() === now.toDateString()) {
                    return ` today_at ${("0" + result.getHours()).slice(-2)}:${("0" + result.getMinutes()).slice(-2)}`
                } else if (result.toDateString() === yesterday.toDateString()) {
                    return ` yesterday_at ${("0" + result.getHours()).slice(-2)}:${("0" + result.getMinutes()).slice(-2)}`
                } else if (result.toDateString() === tomorrow.toDateString()) {
                    return ` tommorow_at ${("0" + result.getHours()).slice(-2)}:${("0" + result.getMinutes()).slice(-2)}`
                } else {
                    return ` ${result.getFullYear()}/${(result.getMonth() + 1)}/${("0" + result.getDate()).slice(-2)} ${("0" + result.getHours()).slice(-2)}:${("0" + result.getMinutes()).slice(-2)}`
                }
            } else if (type === "24h" || type === "12h") {
                return `${("0" + result.getHours()).slice(-2)}:${("0" + result.getMinutes()).slice(-2)}`;
            } else if (type === "datetime") {
                return ` ${result.getFullYear()}/${(result.getMonth() + 1)}/${("0" + result.getDate()).slice(-2)} ${("0" + result.getHours()).slice(-2)}:${("0" + result.getMinutes()).slice(-2)}`
            } else if (type === "date") {
                return `${result.getFullYear()}-${("0" + (result.getMonth() + 1)).slice(-2)}-${("0" + result.getDate()).slice(-2)}`
            } else if (type === "calendar") {
                const result = parseUTCDatetime(val)
            
                return `${result.getFullYear()}-${("0" + (result.getMonth() + 1)).slice(-2)}-${("0" + result.getDate()).slice(-2)} ${("0" + result.getHours()).slice(-2)}:${("0" + result.getMinutes()).slice(-2)}`
            }        
        } else {
            return "-"
        }
    } catch (error) {
        throw error
    }
}

// The API stores UTC. Some answers say so (2026-12-25T01:00:00.000000Z), some leave it out (2026-12-25 01:00:00)
export const parseUTCDatetime = (val) => {
    const is_without_zone = typeof val === 'string' && /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(val.trim())
    return new Date(is_without_zone ? `${val.trim().replace(' ', 'T')}Z` : val)
}

// Breakfast, Lunch, Afternoon, Dinner, or Late Night in the local time of the user
export const getConsumeTimeCategory = (date) => {
    const passed = consumeTimeTokens.filter(dt => date.getHours() >= dt.start)
    return (passed[passed.length - 1] ?? consumeTimeTokens[consumeTimeTokens.length - 1]).name
}

export const getUTCHourOffset = (val, type) => {
    try {
        const offsetMi = new Date().getTimezoneOffset()
        const res = -offsetMi / 60
        return res
    } catch (error) {
        throw error
    }
}

export const convertSignedNumber = (num, ctx) => {
    if(ctx === "+"){
        if(num < 0){
            return num * -1
        } else {
            return num
        }
    } else if (ctx === "-"){
        if(num > 0){
            return num * -1
        } else {
            return num
        }
    } else {
        return false
    }
}

export const calculateAge = (val) => {
    const today = new Date()
    const birthDate = new Date(val)
    let age = today.getFullYear() - birthDate.getFullYear()
    const monthDiff = today.getMonth() - birthDate.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--
    }
    return age
}

export const numberToPrice = (val) => {
    try {
        if (val >= 1000) {
            const res = (val / 1000).toFixed(0)
            return res + 'K'
        } else {
            return val.toString()
        }
    } catch (error) {
        throw error
    }
}

// The API return a list as plain array or inside pagination object
export const getListData = (val) => {
    if(Array.isArray(val)){
        return val
    }
    return val && Array.isArray(val.data) ? val.data : null
}

// The API return a single data as object or inside an array
export const getSingleData = (val) => {
    return (Array.isArray(val) ? val[0] : val) ?? null
}

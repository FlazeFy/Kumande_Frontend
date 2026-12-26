import Swal from "sweetalert2"

/**
 * Asks before a prohibited main ingredient is saved. It is still allowed, because the user can have eaten it already
 *
 * @param {Object} body - Result of useBodyCheck
 * @returns {Promise<boolean>} True when the save can go on
 */
export const confirmBodyCheck = async (body, name, consume_name) => {
    if(body.status !== 'ready') return true

    const result = body.check(name, consume_name)
    if(result.level !== 'prohibited') return true

    const answer = await Swal.fire({
        icon: 'warning',
        title: `Save ${result.name} anyway?`,
        text: 'This is prohibited for you. ' + result.reasons.filter(dt => dt.level === 'prohibited').map(dt => `${dt.title}. ${dt.text}`).join(' '),
        showCancelButton: true,
        confirmButtonText: 'Save anyway',
        cancelButtonText: 'Go back'
    })
    return answer.isConfirmed
}

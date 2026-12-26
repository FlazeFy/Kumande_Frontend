import React, { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCakeCandles, faCalendar, faEnvelope, faPaperPlane } from '@fortawesome/free-solid-svg-icons'

import { getSingleData } from '../../../modules/helpers/converter'
import { getAge } from '../../../modules/helpers/generator'
import useCachedData from '../../../modules/storages/use_cached_data'
import ComponentLoading from '../../../atoms/loading'
import EditProfile from './edit_profile'
import GetQRCode from './get_qrcode'

export default function GetMyProfile({ctx}) {
    //Initial variable
    const { status, data, reload } = useCachedData('/user', ctx)
    const [isPhotoBroken, setIsPhotoBroken] = useState(false)
    const user = getSingleData(data)

    if(status === 'loading') return <ComponentLoading type="profile"/>

    const retry = <button type='button' className='btn btn-link p-0 align-baseline' onClick={reload}>Try again</button>
    if(!user) return <p className='smart-notice profile-hero mb-0' role='alert'>We couldn't load your account. {retry}</p>

    return (
        <>
            <section className='card-box is-blue profile-hero'>
                <span className='profile-avatar' aria-hidden='true'>
                    {
                        user.image_url && !isPhotoBroken ?
                            <img src={user.image_url} alt="" onError={() => setIsPhotoBroken(true)}/>
                        :
                            user.fullname?.charAt(0).toUpperCase()
                    }
                </span>
                <div className='profile-name'>
                    <h2>{user.fullname}</h2>
                    <p>@{user.username}</p>
                    <ul>
                        <li><FontAwesomeIcon icon={faEnvelope}/> {user.email}</li>
                        {user.born_at && <li><FontAwesomeIcon icon={faCakeCandles}/> {getAge(user.born_at)}</li>}
                        {user.created_at && <li><FontAwesomeIcon icon={faCalendar}/> Joined {new Date(user.created_at).toLocaleDateString('en', { month: 'long', year: 'numeric' })}</li>}
                        {user.telegram_user_id && <li><FontAwesomeIcon icon={faPaperPlane}/> Telegram connected</li>}
                    </ul>
                </div>
                <GetQRCode id={user.id}/>
                {status === 'cached' && <p className='profile-cached'>We couldn't load your newest data, so this is the last saved one. {retry}</p>}
            </section>
            <EditProfile ctx="edit_profile" data={user} onchange={reload}/>
        </>
    )
}

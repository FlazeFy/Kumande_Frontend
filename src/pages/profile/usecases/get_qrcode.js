import React, { useState, useEffect } from 'react'
import QRCode from 'qrcode'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faQrcode, faXmark } from '@fortawesome/free-solid-svg-icons'

export default function GetQRCode({ id }) {
    const [error, setError] = useState(false)
    const [qrCodeUrl, setQrCodeUrl] = useState(null)

    useEffect(() => {
        setError(false)
        QRCode.toDataURL(id).then(setQrCodeUrl).catch(() => setError(true))
    }, [id])

    return (
        <>
            <button type="button" className="btn btn-primary" data-bs-toggle="modal" data-bs-target="#qrcodeModal">
                <FontAwesomeIcon icon={faQrcode} className='me-1'/> Multi Login
            </button>
            <div className="modal fade" id="qrcodeModal" tabIndex="-1" aria-labelledby="qrcodeLabel" aria-hidden="true">
                <div className="modal-dialog">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title" id="qrcodeLabel">Connect to Other Kumande Apps</h5>
                            <button type="button" className="btn_close_modal" data-bs-dismiss="modal" aria-label="Close"><FontAwesomeIcon icon={faXmark}/></button>
                        </div>
                        <div className="modal-body text-center p-4">
                            {
                                error ?
                                    <p className='smart-notice' role='alert'>We couldn't make your QR code. Reload the page to try again.</p>
                                :
                                    qrCodeUrl && <img className='profile-qrcode' src={qrCodeUrl} alt="QR code of your account"/>
                            }
                            <div className='text-start mt-3'>
                                <h6>How to Connect :</h6>
                                <ol>
                                    <li>Open your <b>Telegram</b> Apps</li>
                                    <li>Search and chat with Bot <b>@KumandeBot</b> or click this link <a href='https://t.me/KumandeBot'>t.me/KumandeBot</a></li>
                                    <li>Capture and Send this QR to chat box</li>
                                </ol>
                                <p className='smart-notice mb-0'>Only send this code to the bot. Somebody else who has it could connect to your account.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}

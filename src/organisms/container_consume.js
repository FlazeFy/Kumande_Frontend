"use client"
import React from 'react'

//Font awesome classicon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBowlRice, faCake, faHeart, faMugSaucer, faTriangleExclamation } from "@fortawesome/free-solid-svg-icons"
import { convertDatetime, getConsumeTimeCategory, parseUTCDatetime, ucFirstChar } from '../modules/helpers/converter'

export const type_icon = {
    Food: faBowlRice,
    Drink: faMugSaucer,
    Snack: faCake
}

const getPrice = (items) => items['payment_price'] ? `Rp. ${Number(items['payment_price']).toLocaleString()}` : 'Free'

// mini : a small row that opens the consume, or runs func when it is given
export default function ComponentContainerConsume({items, type, func}) {
    // Initial Variable. Some API answers unwrap the detail from its array
    const detail = [].concat(items['consume_detail'])[0]

    const favorite = items['is_favorite'] === 1 && <FontAwesomeIcon icon={faHeart} color="var(--dangerBG)" title='Favorite'/>
    const type_badge = <span className='card-icon'><FontAwesomeIcon icon={type_icon[items['consume_type']] ?? faBowlRice}/></span>

    if(type === 'mini'){
        const body = (
            <>
                {type_badge}
                <span>
                    <b>{items.consume_name} {favorite}</b>
                    <span className='consume-chips'>
                        <span className='consume-provide-holder level-chip is-good'>{detail['provide']}</span>
                        <span className='consume-calorie-holder level-chip is-warning'>{detail['calorie']} Cal</span>
                        {detail['main_ing'] && <span className='consume-main-ing-holder level-chip'>{detail['main_ing']}</span>}
                    </span>
                </span>
            </>
        )

        return func ?
            <button type='button' className='consume-box is-mini' onClick={func}>{body}</button>
        :
            <a className='consume-box is-mini' href={`/consume/${items.slug_name}`}>{body}</a>
    }

    const allergic_names = items['allergic'] && items['allergic'].map(obj => ucFirstChar(obj.allergic_context)).join(', ')
    const consume_at = items['consume_at'] ?? items['created_at']
    const tag_names = (items['consume_tag'] ?? []).map(tag => `#${tag['tag_name']}`)

    return (
        <article className='consume-box is-square'>
            <div className='consume-top'>
                {type_badge}
                {detail['main_ing'] && <span className='level-chip consume-main-ing-holder' title={`Main ingredient : ${detail['main_ing']}`}>{detail['main_ing']}</span>}
                {allergic_names && <span className='level-chip is-danger' title={`You are allergic to : ${allergic_names}`}><FontAwesomeIcon icon={faTriangleExclamation}/><span className='visually-hidden'>Allergic to {allergic_names}</span></span>}
                {favorite}
            </div>
            <div>
                <h3 className='consume-name-holder'><a className='stretched-link' href={`/consume/${items.slug_name}`} title={items.consume_name}>{items.consume_name}</a></h3>
                <p><span className='consume-provide-holder'>{detail['provide']}</span></p>
                <p>
                    <b className='consume-time-holder'>{getConsumeTimeCategory(parseUTCDatetime(consume_at))}</b> <span className='consume-created-at-holder'>{convertDatetime(consume_at, 'calendar').slice(-5)}</span>
                    , <span className='consume-from-holder'>{items['consume_from']}</span>
                </p>
                {items['consume_comment'] && <p className='consume-comment-holder' title={items['consume_comment']}>{items['consume_comment']}</p>}
            </div>
            {
                tag_names.length > 0 &&
                    <div className='consume-tags' title={tag_names.join(', ')}>
                        {tag_names.slice(0, 2).map((name, idx) => <span key={`tag_${idx}`} className='level-chip'>{name}</span>)}
                        {tag_names.length > 2 && <b>+{tag_names.length - 2}</b>}
                    </div>
            }
            <div className='consume-bottom'>
                <b className='consume-payment-holder'>{getPrice(items)}</b>
                <span className='level-chip is-warning consume-calorie-holder'>{detail['calorie']} Cal</span>
            </div>
        </article>
    )
}

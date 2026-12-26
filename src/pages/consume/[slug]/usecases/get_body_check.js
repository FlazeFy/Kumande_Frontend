"use client"
import React from 'react'
import ComponentBodyCheck from '../../../../molecules/body_check'
import ComponentLoading from '../../../../atoms/loading'
import useBodyCheck from '../../../../modules/body/use_body_check'
import { getLocalDay } from '../../../../modules/helpers/date'
import { ucFirstChar } from '../../../../modules/helpers/converter'

export default function GetBodyCheck({main_ing, consume_name, consume_at, allergic}) {
    const body = useBodyCheck()
    // The check also looks for allergies, so the answer of the API is only needed without it
    const is_allergic_shown = allergic?.length > 0 && (!main_ing || body.status === 'error')

    return (
        <section className='page-panel'>
            <h2 className='card-title'>For your body</h2>
            {is_allergic_shown && <p className='consume-allergic' role='alert'>You are allergic to <b>{allergic.map(dt => ucFirstChar(dt.allergic_context)).join(', ')}</b>, and it's in the name of this consume.</p>}
            {
                !main_ing ?
                    <p className='consume-empty'>There is no main ingredient to check. Press <b>Edit</b> to add one.</p>
                : body.status === 'loading' ?
                    <ComponentLoading type="text"/>
                :
                    <ComponentBodyCheck body={body} name={main_ing} consume_name={consume_name} day={getLocalDay(consume_at) ?? undefined}/>
            }
        </section>
    )
}

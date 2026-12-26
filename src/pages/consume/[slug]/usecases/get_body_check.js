"use client"
import React from 'react'
import ComponentBodyCheck from '../../../../molecules/body_check'
import useBodyCheck from '../../../../modules/body/use_body_check'

export default function GetBodyCheck({main_ing, consume_name}) {
    const body = useBodyCheck()

    return <ComponentBodyCheck body={body} name={main_ing} consume_name={consume_name}/>
}

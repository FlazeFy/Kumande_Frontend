"use client"
import React, { useEffect, useState } from 'react'
import { getLocal } from '../../../../modules/storages/local'
import { parseUTCDatetime } from '../../../../modules/helpers/converter'
import { getMonthName } from '../../../../modules/helpers/generator'
import ComponentContainerConsume from '../../../../organisms/container_consume'
import ComponentLoading from '../../../../atoms/loading'

const max_shown = 6

const getMonth = (val) => {
    const date = parseUTCDatetime(val)
    return { month: date.getMonth() + 1, year: date.getFullYear() }
}
const isSame = (a, b) => Boolean(a) && Boolean(b) && String(a).toLowerCase() === String(b).toLowerCase()

export default function GetSimilarConsume({item, consume_at}) {
    //Initial variable
    const [error, setError] = useState(false)
    const [rows, setRows] = useState(null)
    const [picked, setPicked] = useState(null)
    const [isAll, setIsAll] = useState(false)
    const [attempt, setAttempt] = useState(0)
    const token = getLocal("token_key")

    const { slug_name, consume_from, consume_type } = item
    const { provide, main_ing } = item.consume_detail[0] ?? {}
    const { month, year } = getMonth(consume_at)

    useEffect(() => {
        // The answer from before a change must not replace the new one
        let is_active = true
        setError(false)

        fetch(`${process.env.GATSBY_API_URL}/api/v1/consume/by/context/all/all`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ consume_from, consume_type, provide, main_ing, date: `${month}_${year}` })
        })
        .then(res => res.json().then(result => {
            if(!res.ok && res.status !== 404) throw new Error(`Similar consume answered ${res.status}`)
            if(is_active) setRows((result.data ?? []).filter(dt => dt.slug_name !== slug_name))
        }))
        .catch(() => is_active && setError(true))

        return () => {
            is_active = false
        }
    }, [slug_name, consume_from, consume_type, provide, main_ing, month, year, token, attempt])

    // From the closest match to the widest one. A meal can be in more than one
    const isDetail = (dt, key, val) => [].concat(dt.consume_detail ?? []).some(row => isSame(row[key], val))
    const groups = [
        { key: 'main_ing', label: main_ing, title: 'Same main ingredient', check: dt => isDetail(dt, 'main_ing', main_ing) },
        { key: 'provide', label: provide, title: 'Same place', check: dt => isDetail(dt, 'provide', provide) },
        { key: 'from', label: consume_from, title: 'Same from', check: dt => dt.consume_from === consume_from },
        { key: 'type', label: consume_type, title: 'Same type', check: dt => dt.consume_type === consume_type },
        { key: 'month', label: `${getMonthName(month - 1)} ${year}`, title: 'Same month', check: dt => {
            const date = dt.consume_at && getMonth(dt.consume_at)
            return Boolean(date) && date.month === month && date.year === year
        }}
    ].map(dt => ({ ...dt, items: (rows ?? []).filter(dt.check) })).filter(dt => dt.items.length > 0)
    const active = groups.find(dt => dt.key === picked) ?? groups[0]

    const getBody = () => {
        if(error) return <p className='smart-notice' role='alert'>We couldn't load similar meals. <button type='button' className='btn btn-link p-0 align-baseline' onClick={() => setAttempt(attempt + 1)}>Try again</button></p>
        if(!rows) return <ComponentLoading type="picks"/>
        if(!active) return <p className='consume-empty'>Nothing similar yet. It fills up when you add more meals.</p>

        return (
            <>
                <div className='tag-picker' role='group' aria-label='What is similar'>
                    {
                        groups.map(dt => (
                            <button type='button' key={dt.key} title={dt.title} aria-pressed={dt.key === active.key} onClick={() => {
                                setPicked(dt.key)
                                setIsAll(false)
                            }}>{dt.label} <span className='tag-count'>{dt.items.length}</span></button>
                        ))
                    }
                </div>
                <div className='similar-grid'>
                    {(isAll ? active.items : active.items.slice(0, max_shown)).map(dt => <ComponentContainerConsume type="mini" items={dt} key={dt.slug_name}/>)}
                </div>
                {
                    active.items.length > max_shown && !isAll &&
                        <button type='button' className='btn btn-light mt-3' onClick={() => setIsAll(true)}>Show all {active.items.length}</button>
                }
            </>
        )
    }

    return (
        <section className='page-panel consume-similar'>
            <h2 className='card-title'>Similar Consume</h2>
            {getBody()}
        </section>
    )
}

import React from 'react'
import ComponentDonut from '../../../molecules/donut'
import ComponentProfileSummaryInfo from '../../../organisms/container_profile_summary'
import useCachedData from '../../../modules/storages/use_cached_data'

const colors = { Food: 'var(--primaryColor)', Drink: 'var(--dangerBG)', Snack: 'var(--primaryLightBG)' }

export default function GetConsumeData({ctx}) {
    //Initial variable
    const { status, data, reload } = useCachedData('/consume/total/bytype', ctx)
    const rows = (data ?? []).map(dt => ({ label: dt.context, value: Number(dt.total), color: colors[dt.context] ?? 'var(--placeholderColor)' }))
    const total = rows.reduce((sum, dt) => sum + dt.value, 0)

    return (
        <ComponentProfileSummaryInfo title="Consume Total" url="/history" url_name="See History" urlImg='/icons/ConsumeData.png' status={status} onretry={reload}
            empty={total === 0 && 'No consume yet. Your meals are counted here by type.'} stats={rows.map(dt => ({ ...dt, value: dt.value.toLocaleString() }))}
            media={
                <ComponentDonut slices={rows.map(dt => ({ value: dt.value, color: dt.color, title: `${dt.label}, ${dt.value}` }))} label={`${total} consumes by type`}>
                    <b>{total.toLocaleString()}</b>
                    <small>total</small>
                </ComponentDonut>
            }/>
    )
}

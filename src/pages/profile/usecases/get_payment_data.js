import React from 'react'
import ComponentProfileSummaryInfo from '../../../organisms/container_profile_summary'
import { getSingleData } from '../../../modules/helpers/converter'
import useCachedData from '../../../modules/storages/use_cached_data'

const showPrice = (val) => `Rp. ${Math.round(val).toLocaleString()}`

export default function GetPaymentData({ctx}) {
    //Initial variable
    const { status, data, reload } = useCachedData('/count/payment', ctx)
    const item = getSingleData(data)
    const total_days = Number(item?.total_days ?? 0)
    const total_payment = Number(item?.total_payment ?? 0)

    return (
        <ComponentProfileSummaryInfo title="Spending Info" url="/budget" url_name="See Budget" urlImg='/icons/BudgetData.png' status={status} onretry={reload}
            empty={total_days === 0 && 'No payment yet. Add a price to a consume to see your spending.'} stats={[
                { label: 'Total Payment', value: showPrice(total_payment) },
                { label: 'Total Days', value: total_days.toLocaleString() },
                { label: 'Average / Day', value: showPrice(total_payment / total_days) }
            ]}/>
    )
}

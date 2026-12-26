import React from 'react'
import ComponentProfileSummaryInfo from '../../../organisms/container_profile_summary'
import { getSingleData } from '../../../modules/helpers/converter'
import useCachedData from '../../../modules/storages/use_cached_data'

const getValue = (val, unit) => val ? `${Number(val).toLocaleString()} ${unit}` : '-'

export default function GetBodyData({ctx}) {
    //Initial variable
    const { status, data, reload } = useCachedData('/count/calorie', ctx)
    const item = getSingleData(data)

    return (
        <ComponentProfileSummaryInfo title="Body Info" url="/medstory/mybody" url_name="See My Body" urlImg='/icons/BodyData.png' status={status} onretry={reload}
            empty={!item && 'No body data yet. Add your weight and height in My Body Info.'} stats={[
                { label: 'Weight', value: getValue(item?.weight, 'Kg') },
                { label: 'Height', value: getValue(item?.height, 'Cm') },
                { label: 'Calories / Day', value: getValue(item?.result, 'Cal') }
            ]}/>
    )
}

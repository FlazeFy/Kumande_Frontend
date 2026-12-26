"use client"
import React from 'react'
import useSmartDoc from '../../../../modules/smartdoc/use_smart_doc'
import ComponentMedstoryLayout from '../../../../organisms/medstory_layout'
import ComponentSymptomModal, { useSymptomForm } from '../../../../organisms/manage_symptom'
import GetBriefing from './get_briefing'
import GetFoodLink from './get_food_link'
import GetPlan from './get_plan'
import GetRetest from './get_retest'

export default function GetSmartDoc() {
    //Initial variable
    const doc = useSmartDoc()
    const { selected, openForm } = useSymptomForm()

    return (
        <ComponentMedstoryLayout active='smartdoc' doc={doc}>
            <div className='smart-grid'>
                <GetBriefing doc={doc} onadd={() => openForm()}/>
                <GetPlan doc={doc}/>
                <GetFoodLink doc={doc}/>
                <GetRetest doc={doc}/>
            </div>
            <p className='haid-disclaimer'>SmartDoc only compares what you logged. It can show what may be linked, but it can't find an illness or prove a cause. Don't start, stop, or change a medicine because of it. For anything that worries you, see a doctor.</p>
            <ComponentSymptomModal selected={selected} gender={doc.body.gender} onchange={doc.sources.symptoms.refresh}/>
        </ComponentMedstoryLayout>
    )
}

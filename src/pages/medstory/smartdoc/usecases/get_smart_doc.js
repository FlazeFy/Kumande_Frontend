"use client"
import React, { useState } from 'react'
import useSmartDoc from '../../../../modules/smartdoc/use_smart_doc'
import ComponentMedstoryLayout from '../../../../organisms/medstory_layout'
import ComponentModal from '../../../../molecules/modal'
import GetBriefing from './get_briefing'
import GetFoodLink from './get_food_link'
import GetPlan from './get_plan'
import GetRetest from './get_retest'
import GetSymptom from './get_symptom'
import ManageSymptom from './manage_symptom'

const modal = { 'data-bs-toggle': 'modal', 'data-bs-target': '#manageSymptom' }

export default function GetSmartDoc() {
    //Initial variable
    const doc = useSmartDoc()
    // The record in the form, key resets the form every time it is opened
    const [selected, setSelected] = useState({ key: 0, item: null })
    const openForm = (item) => setSelected(prev => ({ key: prev.key + 1, item: item ?? null }))

    return (
        <ComponentMedstoryLayout active='smartdoc' doc={doc}>
            <div className='smart-grid'>
                <GetBriefing doc={doc} modal={modal} onadd={() => openForm()}/>
                <GetPlan doc={doc}/>
                <GetSymptom doc={doc} modal={modal} onopen={openForm}/>
                <GetFoodLink doc={doc}/>
                <GetRetest doc={doc}/>
            </div>
            <p className='haid-disclaimer'>SmartDoc only compares what you logged. It can show what may be linked, but it can't find an illness or prove a cause. Don't start, stop, or change a medicine because of it. For anything that worries you, see a doctor.</p>
            {/* Only the form is reset, bootstrap needs the modal itself to stay */}
            <ComponentModal id='manageSymptom' title={selected.item ? 'Edit symptom' : 'Log a symptom'} button_template={<></>} body={
                <ManageSymptom key={selected.key} item={selected.item} gender={doc.body.gender} onchange={doc.sources.symptoms.refresh}/>
            }/>
        </ComponentMedstoryLayout>
    )
}

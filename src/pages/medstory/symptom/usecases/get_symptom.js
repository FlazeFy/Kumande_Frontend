"use client"
import React from 'react'
import useSmartDoc from '../../../../modules/smartdoc/use_smart_doc'
import ComponentMedstoryLayout from '../../../../organisms/medstory_layout'
import ComponentSymptomModal, { useSymptomForm } from '../../../../organisms/manage_symptom'
import GetSymptomDiary from './get_symptom_diary'
import GetSymptomPattern from './get_symptom_pattern'

export default function GetSymptom() {
    //Initial variable
    const doc = useSmartDoc()
    const { selected, openForm } = useSymptomForm()

    return (
        <ComponentMedstoryLayout active='symptom' doc={doc}>
            <div className='smart-grid'>
                <GetSymptomDiary doc={doc} onopen={openForm}/>
                <GetSymptomPattern doc={doc}/>
            </div>
            <p className='haid-disclaimer'>A pattern shows what may be linked, but it can't find an illness or prove a cause. For anything that worries you, see a doctor.</p>
            <ComponentSymptomModal selected={selected} gender={doc.body.gender} onchange={doc.sources.symptoms.refresh}/>
        </ComponentMedstoryLayout>
    )
}

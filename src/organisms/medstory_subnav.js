import React from "react"
import ComponentSubNav from "../molecules/subnav"

const items = [
    { url: '/medstory/mybody', name: 'My Body' },
    { url: '/medstory/allergic', name: 'Allergic' },
    { url: '/medstory/reminder', name: 'Reminder' },
    { url: '/medstory/smartdoc', name: 'SmartDoc' },
    { url: '/medstory/haid', name: 'Haid Monitoring' },
    { url: '/medstory/symptom', name: 'Symptoms' }
]

export default function ComponentMedstorySubNav({active}) {
    return <ComponentSubNav active={active} label="MedStory menu" items={items}/>
}

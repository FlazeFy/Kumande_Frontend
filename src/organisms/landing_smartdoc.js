import React from "react"

// Font awesome icon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBowlFood, faCalendarWeek, faFileMedical, faListCheck, faNotesMedical, faVial } from "@fortawesome/free-solid-svg-icons"

const tools = [
    { icon: faListCheck, title: 'What matters now', body: 'The 3 most important findings first, each in plain words.' },
    { icon: faCalendarWeek, title: 'Next 7 days', body: "Your planned meals, checked for you. When one doesn't fit, you get an idea for a swap." },
    { icon: faNotesMedical, title: 'Symptom diary', body: 'Log a headache or a rash. After 3 times, SmartDoc looks for a food that often comes before it.' },
    { icon: faBowlFood, title: 'Food behind your numbers', body: "What you ate in the days before a test that wasn't normal." },
    { icon: faVial, title: 'When to test again', body: 'See which tests to repeat and when. The reminder never names the test or your number.' },
    { icon: faFileMedical, title: 'Doctor report', body: 'Numbers, symptoms, allergies, and food together, ready to print or save as PDF.' }
]

export default function ComponentLandingSmartdoc() {
    return (
        <section className="landing-section" id="smartdoc">
            <h2>SmartDoc looks for what you'd miss</h2>
            <p className="landing-lead">One meal says little. Weeks of meals, next to your tests and how you felt, can show a pattern worth taking to a doctor.</p>
            <div className="smart-land">
                <ul className="smart-tools">
                    {
                        tools.map(dt => (
                            <li key={dt.title}>
                                <span className="card-icon"><FontAwesomeIcon icon={dt.icon}/></span>
                                <div>
                                    <h3>{dt.title}</h3>
                                    <p>{dt.body}</p>
                                </div>
                            </li>
                        ))
                    }
                </ul>
                <div className="card-box smart-chat">
                    <h3>Ask SmartDoc <span className="level-chip">AI</span></h3>
                    <p className="card-caption">A sample chat. The AI explains a finding, but it never decides what is safe.</p>
                    <p className="level-chip smart-chat-date">Yesterday</p>
                    <p className="ask-question"><span className="visually-hidden">Question : </span>Why should I skip beef liver?</p>
                    <div className="body-check">
                        <p>Your uric acid is above normal. Beef liver is organ meat, which is very rich in purines, and your body turns those into uric acid.</p>
                        <p><b>What the rules say, and not the AI :</b></p>
                        <p><span className="level-chip is-danger">Prohibited</span> <b>Beef liver</b></p>
                    </div>
                    <p className="level-chip smart-chat-date">Today</p>
                    <p className="ask-question"><span className="visually-hidden">Question : </span>Which medicine should I take?</p>
                    <div className="body-check">
                        <p>SmartDoc can't answer this. Medicine, treatment, and finding an illness are for a doctor or pharmacist, so please ask one.</p>
                    </div>
                </div>
            </div>
        </section>
    )
}

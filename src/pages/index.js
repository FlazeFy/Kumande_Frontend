import * as React from "react"
import { useEffect, useState } from "react"

// Font awesome icon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faArrowRight } from "@fortawesome/free-solid-svg-icons"

import { getLocal } from "../modules/storages/local"
import { input_metrics } from "../modules/body/metric"
import { revealOnScroll } from "../modules/helpers/reveal"
import ComponentLandingCheck from "../organisms/landing_check"
import ComponentLandingDemo from "../organisms/landing_demo"
import ComponentLandingFeatures from "../organisms/landing_features"
import ComponentLandingHaid from "../organisms/landing_haid"
import ComponentLandingQuestions from "../organisms/landing_questions"
import ComponentLandingSmartdoc from "../organisms/landing_smartdoc"

const menu = [
  { url: '#day', name: 'Your day' },
  { url: '#features', name: 'Features' },
  { url: '#medstory', name: 'MedStory' },
  { url: '#check', name: 'Food check' },
  { url: '#smartdoc', name: 'SmartDoc' },
  { url: '#haid', name: 'Haid' },
  { url: '#questions', name: 'Questions' }
]

const day = [
  {
    time: '07:00',
    icon: '/icons/Breakfast.png',
    title: 'Breakfast is already decided',
    body: "You planned it on the schedule, and a reminder can tell you when it's time."
  },
  {
    time: '12:00',
    icon: '/icons/Lunch.png',
    title: 'Lunch fills itself in',
    body: 'Had it before? Type the name, and the place, calories, and price come back with it.'
  },
  {
    time: '19:00',
    icon: '/icons/Dinner.png',
    title: 'Dinner, with the numbers in view',
    body: "Check today's calories and what's left of the budget before you order."
  }
]

const measures = [
  { name: 'Blood pressure', body: 'against salt, alcohol, and caffeine' },
  { name: 'Glucose, HbA1c', body: 'against sugar, starch, and fiber' },
  { name: 'Gout', body: 'against organ meat, purines, and sweet drinks' },
  { name: 'Cholesterol', body: 'against saturated fat and fiber' },
  { name: 'Hemoglobin', body: 'against iron, and the tea or coffee that blocks it' },
  { name: 'Kidney numbers', body: 'against salt, protein, and potassium' }
]

const steps = [
  {
    icon: '/icons/ConsumeData.png',
    when: 'Today',
    title: 'Add one meal',
    body: 'A name, the calories, and the price are enough to start.',
    result: "You see today's calories and what's left of your budget."
  },
  {
    icon: '/icons/BodyData.png',
    when: 'When you have a test',
    title: 'Add a body number',
    body: 'One is enough, like your blood pressure. The rest can wait.',
    result: 'Your food is checked against it, always with a reason.'
  },
  {
    icon: '/icons/Statistics.png',
    when: 'After a few weeks',
    title: 'Let it add up',
    body: 'Keep logging your meals, and note it when you feel unwell.',
    result: 'SmartDoc can start to look for patterns.'
  }
]

const revealed = [
  '.landing-section > h2',
  '.day-list > li',
  '.feature-grid > *',
  '.medstory-band',
  '.medstory-band > *',
  '.landing-lead',
  '.check-grid > *',
  '.smart-tools > li',
  '.smart-chat',
  '.haid-band',
  '.start-list > li',
  '.question-list > *',
  '.landing-end > *'
].join(', ')

const IndexPage = () => {
  // Read after mount : localStorage doesn't exist while the page is built
  const [isLogged, setIsLogged] = useState(false)

  useEffect(() => {
    setIsLogged(getLocal("token_key") !== null)
  }, [])

  useEffect(() => revealOnScroll(revealed), [])

  const cta = isLogged ? { url: '/dashboard', label: 'Open dashboard' } : { url: '/register', label: 'Create account' }

  return (
    <div className="landing">
      <header className="topbar">
        <nav className="topbar-inner" aria-label="Main menu">
          <a className="topbar-brand" href="/"><img src="/logo.png" alt=""/> Kumande</a>
          <ul className="topbar-menu landing-menu">
            {menu.map(dt => <li key={dt.url}><a href={dt.url}>{dt.name}</a></li>)}
          </ul>
          <div className="landing-account">
            {!isLogged && <a className="btn btn-light" href="/login">Sign in</a>}
            <a className="btn btn-primary" href={cta.url}>{cta.label}</a>
          </div>
        </nav>
      </header>
      <main>
        <section className="landing-hero">
          <div className="landing-intro">
            <h1>Eat what you like. Know what it adds up to.</h1>
            <p>Kumande keeps your meals, calories, food budget, and weekly plan in one place, and speaks up when a meal has something you're allergic to.</p>
            <div className="landing-cta">
              <a className="btn btn-primary" href={cta.url}>{cta.label} <FontAwesomeIcon icon={faArrowRight}/></a>
              <a className="btn btn-light" href="#features">See the features</a>
            </div>
          </div>
          <ComponentLandingDemo/>
        </section>

        <section className="landing-section" id="day">
          <h2>Three meals a day, very little typing</h2>
          <ol className="day-list">
            {
              day.map(dt => (
                <li key={dt.time}>
                  <img src={dt.icon} alt="" width="72" height="72"/>
                  <time>{dt.time}</time>
                  <h3>{dt.title}</h3>
                  <p>{dt.body}</p>
                </li>
              ))
            }
          </ol>
        </section>

        <ComponentLandingFeatures/>

        <section className="landing-section" id="medstory">
          <div className="medstory-band">
            <div>
              <h2>MedStory reads your food next to your health</h2>
              <p>Record your body data now and then. Kumande lines it up with what you ate and shows which meals deserve a second look. There are {input_metrics.length} numbers to pick from, and all of them are optional.</p>
              <dl>
                {
                  measures.map(dt => (
                    <div key={dt.name}>
                      <dt>{dt.name}</dt>
                      <dd>{dt.body}</dd>
                    </div>
                  ))
                }
              </dl>
              <p className="card-caption">Kumande is a food diary, not a medical device. Bring your results to a doctor.</p>
            </div>
            <img src="/icons/Allergic.png" alt="" width="480" height="480" loading="lazy"/>
          </div>
        </section>

        <ComponentLandingCheck/>
        <ComponentLandingSmartdoc/>
        <ComponentLandingHaid/>

        <section className="landing-section" id="start">
          <h2>Start with one meal</h2>
          <ol className="start-list">
            {
              steps.map(dt => (
                <li key={dt.title}>
                  <img src={dt.icon} alt="" width="56" height="56" loading="lazy"/>
                  <p className="card-caption">{dt.when}</p>
                  <h3>{dt.title}</h3>
                  <p>{dt.body}</p>
                  <p className="start-result">{dt.result}</p>
                </li>
              ))
            }
          </ol>
        </section>

        <ComponentLandingQuestions/>

        <section className="landing-end">
          <img src="/icons/Eat.png" alt="" width="260" height="260" loading="lazy"/>
          <h2>So, what's for dinner?</h2>
          <a className="btn btn-primary" href={cta.url}>{cta.label} <FontAwesomeIcon icon={faArrowRight}/></a>
          {!isLogged && <p>Already have an account? <a href="/login">Sign in</a></p>}
        </section>
      </main>
      <footer className="landing-footer">
        <span>Kumande is part of FlazenApps</span>
        <nav aria-label="On this page">
          {menu.map(dt => <a key={dt.url} href={dt.url}>{dt.name}</a>)}
          <a href="https://t.me/KumandeBot">Telegram bot</a>
        </nav>
      </footer>
    </div>
  )
}

export default IndexPage

export const Head = () => (
  <>
    <html lang="en"/>
    <title>Kumande - Track your meals, calories, and food budget</title>
    <meta name="description" content="Kumande keeps your meals, calories, food budget, and weekly meal plan in one place, and checks your food against your body numbers and allergies."/>
  </>
)

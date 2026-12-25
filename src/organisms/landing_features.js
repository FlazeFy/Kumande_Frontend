import React from "react"

// Font awesome icon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBowlRice, faHeart, faMapLocationDot, faPrint } from "@fortawesome/free-solid-svg-icons"

export default function ComponentLandingFeatures() {
    return (
        <section className="landing-section" id="features">
            <h2>Log a meal once, use it everywhere</h2>
            <div className="feature-grid">
                <article className="card-box feature-history">
                    <div>
                        <h3>A history you can question</h3>
                        <p>Narrow every meal by type, tag, favorite, or a calorie range. Each one keeps its place, price, photos, and your own comment.</p>
                    </div>
                    <div className="sample-consume" aria-hidden="true">
                        <div className="d-flex justify-content-between">
                            <b><FontAwesomeIcon icon={faHeart} className="me-1" color="var(--dangerBG)"/> <FontAwesomeIcon icon={faBowlRice} className="me-1" color="var(--primaryColor)"/> Chicken satay</b>
                            <span>Rp. 35,000</span>
                        </div>
                        <p>Peanut sauce on the side, please.</p>
                        <div className="sample-chips">
                            <span>520 Cal</span>
                            <span>Chicken</span>
                            <span>#weekend</span>
                        </div>
                    </div>
                </article>
                <article className="card-box is-blue feature-tall">
                    <img src="/icons/Calendar.png" alt="" width="260" height="260" loading="lazy"/>
                    <h3>A week of meals, decided</h3>
                    <p>Fill breakfast, lunch, and dinner from food you already know. The calendar then shows calories or spending day by day.</p>
                </article>
                <article className="card-box">
                    <img className="feature-icon" src="/icons/BudgetData.png" alt="" loading="lazy"/>
                    <h3>A budget per month</h3>
                    <p>Set the limit, see what's left, and open any month to read its payments.</p>
                </article>
                <article className="card-box">
                    <img className="feature-icon" src="/icons/Statistics.png" alt="" loading="lazy"/>
                    <h3>Where it all comes from</h3>
                    <p>Charts by type, place, source, and main ingredient.</p>
                </article>
                <article className="card-box">
                    <img className="feature-icon" src="/icons/Collection.png" alt="" loading="lazy"/>
                    <h3>Lists worth comparing</h3>
                    <p>Group your weekday lunches and check their calories and price against everything else.</p>
                </article>
                <article className="card-box">
                    <img className="feature-icon" src="/icons/Tag.png" alt="" loading="lazy"/>
                    <h3>Tags that add up</h3>
                    <p>Ask one tag what it cost you and how many calories it holds.</p>
                </article>
                <article className="card-box is-outline feature-wide">
                    <img src="/icons/Bot.png" alt="" loading="lazy"/>
                    <div>
                        <h3>Also in your Telegram</h3>
                        <p>Scan the QR code from your profile and send it to <a href="https://t.me/KumandeBot">@KumandeBot</a> to connect your account.</p>
                    </div>
                </article>
                <div className="feature-stack">
                    <article className="card-box is-outline">
                        <h3><FontAwesomeIcon icon={faMapLocationDot} className="me-2"/>Places on a map</h3>
                        <p>See cafes and restaurants pinned with PinMarker.</p>
                    </article>
                    <article className="card-box is-outline">
                        <h3><FontAwesomeIcon icon={faPrint} className="me-2"/>Paper, when needed</h3>
                        <p>Preview a meal or a month of payments as a document.</p>
                    </article>
                </div>
            </div>
        </section>
    )
}

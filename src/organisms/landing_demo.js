import React, { useState } from "react"

// Font awesome icon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faCheck, faCheckCircle, faFire, faPlus, faTriangleExclamation, faWallet } from "@fortawesome/free-solid-svg-icons"

// Modules
import { numberToPrice } from "../modules/helpers/converter"

// Molecules
import ComponentHalfGauge from "../molecules/half_gauge"
import ComponentSegmentBar from "../molecules/segment_bar"

const foods = [
    { name: 'Shrimp fried rice', calorie: 640, price: 28000 },
    { name: 'Iced milk coffee', calorie: 180, price: 22000 },
    { name: 'Chicken satay', calorie: 520, price: 35000 },
    { name: 'Gado-gado', calorie: 410, price: 18000 },
    { name: 'Potato donut', calorie: 290, price: 12000 }
]
const target = 2000
const budget = 100000
const allergic = 'shrimp'

export default function ComponentLandingDemo() {
    const [plate, setPlate] = useState(['Iced milk coffee', 'Gado-gado'])

    const selected = foods.filter(dt => plate.includes(dt.name))
    const calorie = selected.reduce((sum, dt) => sum + dt.calorie, 0)
    const price = selected.reduce((sum, dt) => sum + dt.price, 0)
    const found = selected.find(dt => dt.name.toLowerCase().includes(allergic))

    const toggle = (name) => {
        setPlate(plate.includes(name) ? plate.filter(dt => dt !== name) : [...plate, name])
    }

    return (
        <section className="demo" aria-label="Try Kumande with a sample day">
            <div className="card-box is-blue demo-plate">
                <div>
                    <h2 className="card-title">Try it. What did you have today?</h2>
                    <div className="demo-foods">
                        {
                            foods.map(dt => {
                                const is_selected = plate.includes(dt.name)

                                return (
                                    <button key={dt.name} aria-pressed={is_selected} onClick={() => toggle(dt.name)}>
                                        <FontAwesomeIcon icon={is_selected ? faCheck : faPlus} fixedWidth/> {dt.name}
                                    </button>
                                )
                            })
                        }
                    </div>
                </div>
                <img src="/icons/Consume.png" alt="" width="260" height="260"/>
            </div>

            <div className="card-box">
                <span className="card-icon"><FontAwesomeIcon icon={faFire}/></span>
                <h3 className="card-title mt-3">Calories</h3>
                <p className="card-caption">{calorie > target ? `${calorie - target} Cal over your target` : `${target - calorie} Cal left for today`}</p>
                <p className="card-value mt-3" aria-live="polite">{calorie} / <small>{target} Cal</small></p>
                <ComponentSegmentBar value={calorie} max={target} label="Calories in the sample day" total={12}/>
            </div>

            <div className="card-box">
                <div className="d-flex align-items-center" style={{gap:"var(--spaceMD)"}}>
                    <span className="card-icon is-warning"><FontAwesomeIcon icon={faWallet}/></span>
                    <div>
                        <h3 className="card-title">Budget</h3>
                        <p className="card-caption">Rp. {numberToPrice(price)} spent</p>
                    </div>
                </div>
                <ComponentHalfGauge percentage={price / budget * 100} title={price > budget ? 'Overload!' : `Rp. ${numberToPrice(budget - price)}`} caption={price > budget ? `Rp. ${numberToPrice(price - budget)} over` : 'left to spend'}/>
            </div>

            <div className={found ? "card-box demo-alert is-found" : "card-box demo-alert"} role="status">
                <span className={found ? "card-icon is-danger" : "card-icon is-success"}><FontAwesomeIcon icon={found ? faTriangleExclamation : faCheckCircle}/></span>
                <div>
                    <h3 className="card-title">{found ? "You're allergic to shrimp" : 'No allergens found'}</h3>
                    <p className="card-caption">{found ? `Found in ${found.name}` : 'This sample user avoids shrimp'}</p>
                </div>
            </div>
        </section>
    )
}

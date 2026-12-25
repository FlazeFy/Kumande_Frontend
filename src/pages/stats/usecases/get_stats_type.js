import React from 'react'
import { storeLocal, getLocal } from '../../../modules/storages/local'

export default function GetStatsType() {
    function toogleStats(val) {
        storeLocal("stats_type_sess",val) 

        window.location.reload(false)
    }

    const selectedStatsType = getLocal("stats_type_sess")

    return (
        <div className="form-floating type-select">
            <select className="form-select" defaultValue={selectedStatsType ?? ""} id="floatingSelect" onChange={(e) => toogleStats(e.target.value)} aria-label="Floating label select example">
                {!selectedStatsType && <option value="" disabled>Choose one</option>}
                <option value="consume">Consume</option>
                <option value="spending">Spending</option>
                <option value="health">Health</option>
                <option value="budget">Budget</option>
            </select>
            <label htmlFor="floatingSelect">Select Context</label>
        </div>
    )
}
  

import React from 'react'
import { storeLocal, getLocal } from '../../../modules/storages/local'

export default function FilterConsumeLimit(props) {
    const toogle = (val) => {
        storeLocal("Table_limit_all_consume",val) 
        props.onchange()
    }

    const selectedConsumeLimit = getLocal("Table_limit_all_consume")

    return (
        <div className="form-floating">
            <select className="form-select" defaultValue={selectedConsumeLimit} id="floatingSelect" onChange={(e) => toogle(e.target.value)} aria-label="Floating label select example">
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
                <option value="100">100</option>
            </select>
            <label htmlFor="floatingSelect">Limit Per Page</label>
        </div>
    )
}
  

import React from 'react'
import { storeLocal, getLocal } from '../../../modules/storages/local'

export default function FilterIsFavoriteConsume(props) {
    const toogle = (val) => {
        storeLocal("Table_filter_favorite_all_consume",val) 
        props.onchange()
    }

    const selectedIsFav = getLocal("Table_filter_favorite_all_consume")

    return (
        <div className="form-floating">
            <select className="form-select" defaultValue={selectedIsFav} id="floatingSelect" onChange={(e) => toogle(e.target.value)} aria-label="Floating label select example">
                <option value="all">All</option>
                <option value="1">Yes</option>
                <option value="0">No</option>
            </select>
            <label htmlFor="floatingSelect">Filter By Favorite</label>
        </div>
    )
}
  

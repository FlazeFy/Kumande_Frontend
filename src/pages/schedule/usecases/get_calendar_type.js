import React from 'react'

const types = [
    { key: 'daily_total_calorie', name: 'Calories' },
    { key: 'daily_total_spending', name: 'Spending' },
    { key: 'daily_all_consume', name: 'Meals' }
]

export default function GetCalendarType({selected, onchange}) {
    return (
        <div className='week-type' role='group' aria-label='What to show in the calendar'>
            {types.map(({ key, name }) => <button type='button' key={key} aria-pressed={key === selected} onClick={() => onchange(key)}>{name}</button>)}
        </div>
    )
}

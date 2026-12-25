import React from "react"

export default function ComponentButtonContentImg(props){
    return (
        <a className="link-tile" href={props.url && `/${props.url}`}>
            <img src={props.icon_url} alt=""/>
            <div>
                <h2 className="card-title">{props.button_title}</h2>
                <p className="card-caption">{props.button_content}</p>
            </div>
        </a>
    )
}

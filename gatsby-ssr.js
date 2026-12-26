import React from "react"
import { theme_script } from "./src/modules/helpers/theme"

export const onRenderBody = ({ setHeadComponents }) => {
    setHeadComponents([<script key="theme" dangerouslySetInnerHTML={{ __html: theme_script }}/>])
}

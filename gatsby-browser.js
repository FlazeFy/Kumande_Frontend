// Bootstrap 5, first so the design token below can override it
import 'bootstrap/dist/css/bootstrap.min.css'
import "bootstrap/dist/js/bootstrap.bundle"

// FontAwesome
import '@fortawesome/fontawesome-svg-core/styles.css'

// Toast
import 'react-toastify/dist/ReactToastify.css'

// All Page CSS
import "./src/design_token/styles/fonts.css"
import "./src/design_token/styles/global.css"
import "./src/design_token/styles/button.css"
import "./src/design_token/styles/typography.css"
import "./src/design_token/styles/container.css"
import "./src/design_token/styles/form.css"
import "./src/design_token/styles/loading.css"
import "./src/design_token/styles/table.css"
import "./src/design_token/styles/modal.css"
import "./src/design_token/styles/vendor.css"

// Component CSS
import "./src/design_token/styles/bars.css"
import "./src/design_token/styles/dashboard.css"
import "./src/design_token/styles/schedule.css"
import "./src/design_token/styles/budget.css"
import "./src/design_token/styles/consume.css"
import "./src/design_token/styles/list.css"
import "./src/design_token/styles/profile.css"
import "./src/design_token/styles/login.css"
import "./src/design_token/styles/landing.css"
import "./src/design_token/styles/haid.css"
import "./src/design_token/styles/smartdoc.css"
import "./src/design_token/styles/workout.css"
import "./src/design_token/styles/chat.css"
import "./src/design_token/styles/report.css"
import "./src/design_token/styles/assistant.css"

import { applyTheme } from "./src/modules/helpers/theme"

// The color mode is already set by gatsby-ssr.js. These are for a page that was open before it changed : from the back button, or in another tab
export const onClientEntry = () => {
    applyTheme()
    window.addEventListener('pageshow', applyTheme)
    window.addEventListener('storage', applyTheme)
}

// The mascot, on every page. It is loaded apart from the page, so it can fail without the page noticing
export const onInitialClientRender = () => {
    import("./src/organisms/assistant")
        .then(({ mountAssistant }) => mountAssistant())
        .catch(error => console.warn('The assistant is hidden :', error))
}

import * as React from "react"
import ComponentPageLayout from "../../organisms/page_layout"
import ManageTheme from "./usecases/manage_theme"

const SettingPage = () => (
    <ComponentPageLayout active="setting" title="Settings" caption="How Kumande looks on this device.">
        <ManageTheme/>
    </ComponentPageLayout>
)

export default SettingPage

export const Head = () => <title>Settings Page</title>

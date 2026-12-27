import * as React from "react"
import ComponentPageLayout from "../../organisms/page_layout"
import GetReference from "./usecases/get_reference"

const ReferencePage = () => (
    <ComponentPageLayout active="reference" title="References" caption="Where the health information in Kumande comes from.">
        <GetReference/>
    </ComponentPageLayout>
)

export default ReferencePage

export const Head = () => <title>References Page</title>

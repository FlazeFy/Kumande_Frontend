import * as React from "react"
import ComponentPageLayout from "../../organisms/page_layout"
import GetListDashboard from "./usecases/get_list_dashboard"

const ListPage = () => {
  return (
    <ComponentPageLayout active="list" title="Consume Lists" caption="Group meals that belong together, then compare their calories and price.">
      <GetListDashboard ctx=""/>
    </ComponentPageLayout>
  )
}

export default ListPage

export const Head = () => <title>List Page</title>

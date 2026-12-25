import * as React from "react"
import ComponentPageLayout from "../../organisms/page_layout"
import GetAllConsumePagination from "./usecases/get_all_consume_pagination"

// Font awesome icon
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faPlus } from "@fortawesome/free-solid-svg-icons"

const HistoryPage = () => {
  return (
    <ComponentPageLayout active="history" title="History" caption="Everything you ate and drank, newest first."
      action={<a className="btn btn-primary" href="/add_consume"><FontAwesomeIcon icon={faPlus}/> Add Consume</a>}>
      <GetAllConsumePagination ctx="all_consume"/>
    </ComponentPageLayout>
  )
}

export default HistoryPage

export const Head = () => <title>History Page</title>

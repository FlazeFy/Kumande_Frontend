import * as React from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faPlus } from "@fortawesome/free-solid-svg-icons"
import ComponentPageLayout from "../../organisms/page_layout"
import ComponentModal from "../../molecules/modal"
import GetListDashboard from "./usecases/get_list_dashboard"
import PostList from "./usecases/post_list"

const ListPage = () => {
  return (
    <ComponentPageLayout active="list" title="Consume Lists" caption="Group meals that belong together, then compare their calories and price." action={
      <ComponentModal id="addListModal" title="Add List" button_class="btn btn-primary" button_icon={<FontAwesomeIcon icon={faPlus} className="me-2"/>} body={<PostList ctx="add_list"/>}/>
    }>
      <GetListDashboard/>
    </ComponentPageLayout>
  )
}

export default ListPage

export const Head = () => <title>List Page</title>

import * as React from "react"
import { useState } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons"

import { getLocal } from "../../../modules/storages/local"
import { convertDatetime } from "../../../modules/helpers/converter"
import { fetchData } from "../../../modules/body/fetch_data"
import ComponentPageLayout from "../../../organisms/page_layout"
import ComponentLoading from "../../../atoms/loading"
import GetListMeal from "./usecases/get_list_meal"
import GetListStatistic from "./usecases/get_list_statistic"
import EditList from "./usecases/edit_list"
import DeleteList from "./usecases/delete_list"

export default function ListDetailPage({ params }) {
  //Initial variable
  const [status, setStatus] = useState('loading')
  const [item, setItem] = useState(null)

  // Read the token here, the first render of the production build has no localStorage
  const fetchList = () => fetchData(`/list/detail/${params.id}`, getLocal("token_key"))
    .then(result => {
      setItem(result)
      setStatus(result ? 'ready' : 'missing')
    })
    .catch(() => setStatus('error'))

  const retry = () => {
    setStatus('loading')
    fetchList()
  }

  const total = item?.consume?.length ?? 0
  const caption = item && `${total === 0 ? 'No meal yet' : `${total} meal${total > 1 ? 's' : ''}`}, created at ${convertDatetime(item.created_at, 'calendar')}`

  const getBody = () => {
    if(status === 'loading') return <ComponentLoading type="list_detail"/>
    if(status === 'error'){
      return <p className="smart-notice" role="alert">We couldn't load this list. <button type="button" className="btn btn-link p-0 align-baseline" onClick={retry}>Try again</button></p>
    }
    if(status === 'missing'){
      return (
        <section className="page-panel text-center">
          <h2 className="card-title">List not found</h2>
          <p className="mb-0">It may have been deleted. Your other lists are still there.</p>
        </section>
      )
    }

    return (
      <div className="list-detail">
        <GetListMeal ctx="list_meal" list_id={params.id} items={item.consume ?? []} onchange={fetchList}/>
        <EditList ctx="edit_list" list_id={params.id} data={item} onchange={fetchList}/>
        <GetListStatistic items={item.consume ?? []} whole_avg_calorie={item.whole_avg_calorie} whole_avg_price={item.whole_avg_price}/>
      </div>
    )
  }

  return (
    <ComponentPageLayout onready={fetchList} active="list" title={status === 'ready' ? item.list_name : "List Detail"} caption={status === 'ready' ? caption : null} action={
      <>
        <a className="btn btn-light" href="/list"><FontAwesomeIcon icon={faArrowLeft}/> Back to Lists</a>
        {status === 'ready' && <DeleteList list_id={params.id}/>}
      </>
    }>
      {getBody()}
    </ComponentPageLayout>
  )
}

export const Head = () => <title>List Detail Page</title>

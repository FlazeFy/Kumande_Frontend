import * as React from "react"
import { useState } from "react"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faPenToSquare, faPrint, faXmark } from "@fortawesome/free-solid-svg-icons"

import { getLocal } from "../../../modules/storages/local"
import { convertDatetime } from "../../../modules/helpers/converter"
import { fetchData } from "../../../modules/body/fetch_data"
import ComponentPageLayout from "../../../organisms/page_layout"
import ComponentLoading from "../../../atoms/loading"
import GetConsumeSummary from "./usecases/get_consume_summary"
import GetConsumePayment from "./usecases/get_consume_payment"
import GetConsumeSchedule from "./usecases/get_consume_schedule"
import GetConsumePlace from "./usecases/get_consume_place"
import GetConsumeGallery from "./usecases/get_consume_gallery"
import GetSimilarConsume from "./usecases/get_similar_consume"
import GetBodyCheck from "./usecases/get_body_check"
import EditConsume from "./usecases/edit_consume"

export default function ConsumeDetail({ params }) {
  //Initial variable
  const [status, setStatus] = useState('loading')
  const [item, setItem] = useState(null)
  const [isEditing, setIsEditing] = useState(false)

  // Read the token here, the first render of the production build has no localStorage
  const fetchConsume = () => fetchData(`/consume/detail/${params.slug}`, getLocal("token_key"))
    .then(result => {
      // Some API answers unwrap the detail from its array
      setItem(result && { ...result, consume_detail: [].concat(result.consume_detail ?? []) })
      setStatus(result ? 'ready' : 'missing')
    })
    .catch(() => setStatus('error'))

  const retry = () => {
    setStatus('loading')
    fetchConsume()
  }

  const handleSaved = () => {
    setIsEditing(false)
    fetchConsume()
  }

  const getBody = () => {
    if(status === 'loading') return <ComponentLoading type="consume_detail"/>
    if(status === 'error'){
      return <p className="smart-notice" role="alert">We couldn't load this consume. <button type="button" className="btn btn-link p-0 align-baseline" onClick={retry}>Try again</button></p>
    }
    if(status === 'missing'){
      return (
        <section className="page-panel text-center">
          <h2 className="card-title">Consume not found</h2>
          <p className="mb-0">It may have been deleted. <a href="/history">Open your history</a> to find another one.</p>
        </section>
      )
    }

    const detail = item.consume_detail[0] ?? {}
    const consume_at = item.consume_at ?? item.created_at

    return (
      <>
        {item.deleted_at && <p className="smart-notice">This consume was deleted at {convertDatetime(item.deleted_at, 'calendar')}.</p>}
        <div className="consume-page">
          <div className="consume-main">
            {
              isEditing ?
                <EditConsume ctx="edit_consume" data={item} onchange={handleSaved}/>
              :
                <GetConsumeSummary item={item} consume_at={consume_at}/>
            }
            <div className="consume-pair">
              <GetConsumePayment items={item.payment ?? []} onchange={fetchConsume}/>
              <GetConsumeSchedule items={item.schedule ?? []}/>
            </div>
            <GetConsumeGallery ctx="consume_gallery" id={item.id} slug={item.slug_name} consume_name={item.consume_name}/>
          </div>
          <aside className="consume-side">
            {/* The edit form has its own check, of what is typed */}
            {!isEditing && <GetBodyCheck main_ing={detail.main_ing} consume_name={item.consume_name} consume_at={consume_at} allergic={item.allergic}/>}
            <GetConsumePlace items={item.consume_detail}/>
          </aside>
        </div>
        <GetSimilarConsume item={item} consume_at={consume_at}/>
      </>
    )
  }

  return (
    <ComponentPageLayout onready={fetchConsume} active="history" title={status === 'ready' ? item.consume_name : "Consume Detail"} caption={status === 'ready' ? `${item.consume_type} from ${item.consume_from}` : null} action={
      status === 'ready' &&
        <>
          <button type="button" className="btn btn-light" onClick={() => setIsEditing(!isEditing)}><FontAwesomeIcon icon={isEditing ? faXmark : faPenToSquare}/> {isEditing ? 'Cancel Edit' : 'Edit'}</button>
          <a className="btn btn-primary" href={`/document/consume/${item.slug_name}`}><FontAwesomeIcon icon={faPrint}/> Preview Doc</a>
        </>
    }>
      {getBody()}
    </ComponentPageLayout>
  )
}

export const Head = () => <title>Consume Detail Page</title>

import * as React from "react"
import { useState } from "react"
import { getLocal } from "../../../modules/storages/local"
import Swal from 'sweetalert2'
import GetSimilarConsume from "./usecases/get_similar_consume"
import ComponentPageLayout from "../../../organisms/page_layout"
import ComponentContainerConsume from "../../../organisms/container_consume"
import GetConsumeGallery from "./usecases/get_consume_gallery"
import ComponentAlertBox from "../../../molecules/alert_box"
import { getCleanTitleFromCtx } from "../../../modules/helpers/converter"
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome"
import { faPrint } from "@fortawesome/free-solid-svg-icons"
import GetToggleEdit from "./usecases/toggle_edit"
import EditConsume from "./usecases/edit_consume"
import ComponentLoading from '../../../atoms/loading'

export default function ConsumeDetail({ params }) {
  //Initial variable
  const ctx = 'detail_'
  const [error, setError] = useState(null)
  const [isLoaded, setIsLoaded] = React.useState(false)
  const [item, setItem] = useState(null)
  const token = getLocal("token_key")

  const fetchConsume = () => {
    fetch(`${process.env.GATSBY_API_URL}/api/v1/consume/detail/`+params.slug, {
      headers: {
          Authorization: `Bearer ${token}`
      }
    })
    .then(res => res.json())
      .then(
      (result) => {
        setIsLoaded(true)
        if(result.data){
          setItem(result.data)
        } else {
          setError({ message: result.message ?? "Consume not found" })
        }
      },
      (error) => {
        Swal.fire({
          icon: "error",
          title: "Oops...",
          text: "Something went wrong!",
        })
        if(getLocal(ctx + "_sess") !== null){
          setIsLoaded(true)
          setItem(JSON.parse(getLocal(ctx + "_sess")))
        } else {
          setIsLoaded(true)
          setError(error)
        }
      }
    )
  }

  if (error) {
    return (
      <ComponentPageLayout onready={fetchConsume} active="history" title="Consume Detail">
        <ComponentAlertBox message={error.message} type='danger' context={getCleanTitleFromCtx(ctx)}/>
      </ComponentPageLayout>
    )
  } else if (!isLoaded) {
    return (
      <ComponentPageLayout onready={fetchConsume} active="history" title="Consume Detail">
        <ComponentLoading type="detail"/>
      </ComponentPageLayout>
    )
  } else {
    const date = new Date(item.created_at)
    const month = date.getMonth()+1
    const year = date.getFullYear()
  
    return (
      <ComponentPageLayout onready={fetchConsume} active="history" title={item.consume_name} caption={`${item.consume_type} from ${item.consume_from}`} action={
        <>
          <GetToggleEdit onchange={fetchConsume}/>
          <a className="btn btn-primary" href={`/document/consume/${item.slug_name}`}><FontAwesomeIcon icon={faPrint}/> Preview Doc</a>
        </>
      }>
        {
          getLocal('is_edit_consume') === 'true' ?
            <EditConsume data={item} ctx='edit_consume' onchange={fetchConsume}/>
          :
            <ComponentContainerConsume fetchConsume={fetchConsume} ctx="consume_detail" items={item} type="detail"/>
        }
        <GetConsumeGallery id={item.id} slug={item.slug_name} consume_name={item.consume_name}/>
        <GetSimilarConsume ctx={`similar_consume`} provide={item.consume_detail[0].provide} main_ing={item.consume_detail[0].main_ing} 
          consume_from={item.consume_from} consume_type={item.consume_type} month={month} year={year} slug={item.slug_name}/>
      </ComponentPageLayout>
    )
  }
}
export const Head = () => <title>Consume Detail Page</title>

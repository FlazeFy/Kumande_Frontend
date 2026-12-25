import * as React from "react"
import ComponentPageLayout from "../../organisms/page_layout"
import GetMapsboard from "./usecases/get_maps_board"

const MapsPage = () => {
  return (
    <ComponentPageLayout active="maps" is_bleed={true}>
      <GetMapsboard ctx="maps_board"/>
    </ComponentPageLayout>
  )
}

export default MapsPage

export const Head = () => <title>Maps Page</title>

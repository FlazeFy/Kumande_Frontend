import * as React from "react"
import ComponentPageLayout from "../../organisms/page_layout"
import GetBodyData from "./usecases/get_body_data"
import GetConsumeData from "./usecases/get_consume_data"
import GetMyProfile from "./usecases/get_my_profile"
import GetPaymentData from "./usecases/get_payment_data"

const ProfilePage = () => {
  return (
    <ComponentPageLayout active="profile" title="Profile" caption="Your account and a summary of your data.">
      <div className="row g-3">
        <div className="col-lg-5">
          <GetMyProfile ctx="get_my_profile"/>
        </div>
        <div className="col-lg-7">
          <div className="row g-3">
            <div className="col-md-6">
              <GetPaymentData ctx="get_spending_data"/>
            </div>
            <div className="col-md-6">
              <GetConsumeData ctx="get_consume_data"/>
            </div>
            <div className="col-12">
              <GetBodyData ctx="get_body_data"/>
            </div>
          </div>
        </div>
      </div>
    </ComponentPageLayout>
  )
}

export default ProfilePage

export const Head = () => <title>Profile Page</title>

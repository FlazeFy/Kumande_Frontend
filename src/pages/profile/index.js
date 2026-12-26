import * as React from "react"
import ComponentPageLayout from "../../organisms/page_layout"
import GetBodyData from "./usecases/get_body_data"
import GetConsumeData from "./usecases/get_consume_data"
import GetMyProfile from "./usecases/get_my_profile"
import GetPaymentData from "./usecases/get_payment_data"

const ProfilePage = () => {
  return (
    <ComponentPageLayout active="profile" title="Profile" caption="Your account and a summary of your data.">
      <div className="profile-grid">
        <GetMyProfile ctx="get_my_profile"/>
        <div className="profile-side">
          <GetConsumeData ctx="get_consume_data"/>
          <GetPaymentData ctx="get_spending_data"/>
          <GetBodyData ctx="get_body_data"/>
        </div>
      </div>
    </ComponentPageLayout>
  )
}

export default ProfilePage

export const Head = () => <title>Profile Page</title>

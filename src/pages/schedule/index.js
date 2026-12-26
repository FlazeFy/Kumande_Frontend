import * as React from "react"
import { useEffect } from "react"
import { useState } from "react"
import { getLocal, storeLocal } from "../../modules/storages/local"
import ComponentPageLayout from "../../organisms/page_layout"
import GetDailyCalendar from "./usecases/get_daily_calendar"
import GetMySchedule from "./usecases/get_my_schedule"

const SchedulePage = () => {
  const [calendarType, setCalendarType] = useState(getLocal("calendar_type_sess") || 'daily_total_calorie')

  useEffect(() => {
    if(getLocal("calendar_type_sess") == null){
      storeLocal("calendar_type_sess",'daily_total_calorie') 
    }
  }, []);

  const handleCalendarTypeChange = (val) => {
    storeLocal("calendar_type_sess", val)
    setCalendarType(val)
  };

  return (
    <ComponentPageLayout active="schedule" title="Schedule" caption="Plan the week's meals, then check them against what you really had.">
      <div className="schedule-grid">
        <GetMySchedule ctx="my_schedule"/>
        <GetDailyCalendar ctx={calendarType} onchange={handleCalendarTypeChange}/>
      </div>
    </ComponentPageLayout>
  )
}

export default SchedulePage

export const Head = () => <title>Schedule Page</title>

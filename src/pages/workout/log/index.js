import * as React from "react"
import ComponentPageLayout from "../../../organisms/page_layout"
import GetWorkoutLog from "./usecases/get_workout_log"

const WorkoutLogPage = () => {
  return (
    <ComponentPageLayout active="workout" title="Workout" caption="Every workout you did, with its numbers.">
      <GetWorkoutLog/>
    </ComponentPageLayout>
  )
}

export default WorkoutLogPage

export const Head = () => <title>Workout Log Page</title>

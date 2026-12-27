import * as React from "react"
import ComponentPageLayout from "../../../organisms/page_layout"
import GetWorkoutPlan from "./usecases/get_workout_plan"

const WorkoutPlanPage = () => {
  return (
    <ComponentPageLayout active="workout" title="Workout" caption="What you want to do each week, and what is already done.">
      <GetWorkoutPlan/>
    </ComponentPageLayout>
  )
}

export default WorkoutPlanPage

export const Head = () => <title>Workout Plan Page</title>

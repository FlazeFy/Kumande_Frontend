import * as React from "react"
import ComponentPageLayout from "../../../organisms/page_layout"
import GetWorkoutOverview from "./usecases/get_workout_overview"

const WorkoutOverviewPage = () => {
  return (
    <ComponentPageLayout active="workout" title="Workout" caption="Your week at a glance, and an idea for today.">
      <GetWorkoutOverview/>
    </ComponentPageLayout>
  )
}

export default WorkoutOverviewPage

export const Head = () => <title>Workout Overview Page</title>

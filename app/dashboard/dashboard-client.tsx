'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { DatePicker } from '@/components/ui/date-picker'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { format } from 'date-fns'
import { Dumbbell, Clock, Weight } from 'lucide-react'

type SetData = {
  id: number
  setNumber: number
  reps: number | null
  weight: string | null
  weightUnit: string
  timeSeconds: number | null
  distanceMeters: string | null
  rir: number | null
  isCompleted: boolean
}

type ExerciseData = {
  workoutExerciseId: number
  order: number
  exerciseId: number
  exerciseName: string
  exerciseCategory: string
  sets: SetData[]
}

type WorkoutData = {
  id: number
  name: string
  isTemplate: boolean
  scheduledFor: Date | null
  startedAt: Date | null
  completedAt: Date | null
  createdAt: Date
  exercises: ExerciseData[]
}

type DashboardClientProps = {
  workouts: Array<{
    id: number
    name: string
    isTemplate: boolean
    scheduledFor: Date | null
    startedAt: Date | null
    completedAt: Date | null
    createdAt: Date
    workoutExercises: Array<{
      id: number
      order: number
      exerciseId: number
      exercise: {
        id: number
        name: string
        category: string
      }
      sets: Array<{
        id: number
        setNumber: number
        reps: number | null
        weight: string | null
        weightUnit: string
        timeSeconds: number | null
        distanceMeters: string | null
        rir: number | null
        isCompleted: boolean
      }>
    }>
  }>
  initialDate: Date
}

export function DashboardClient({ workouts: rawWorkouts, initialDate }: DashboardClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  // Transform database structure to UI structure
  const workouts: WorkoutData[] = rawWorkouts.map(workout => ({
    id: workout.id,
    name: workout.name,
    isTemplate: workout.isTemplate,
    scheduledFor: workout.scheduledFor,
    startedAt: workout.startedAt,
    completedAt: workout.completedAt,
    createdAt: workout.createdAt,
    exercises: workout.workoutExercises.map(we => ({
      workoutExerciseId: we.id,
      order: we.order,
      exerciseId: we.exerciseId,
      exerciseName: we.exercise.name,
      exerciseCategory: we.exercise.category,
      sets: we.sets,
    })),
  }))

  const handleDateChange = (date: Date | undefined) => {
    if (!date) return

    const params = new URLSearchParams(searchParams.toString())
    params.set('date', date.toISOString())
    router.push(`/dashboard?${params.toString()}`)
    router.refresh() // Force server component to re-execute
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <DatePicker date={initialDate} onDateChange={handleDateChange} />
        <p className="text-sm text-muted-foreground">
          {workouts.length} workout{workouts.length !== 1 ? 's' : ''} on {format(initialDate, 'do MMM yyyy')}
        </p>
      </div>

      {workouts.length === 0 ? (
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">No workouts logged for this date.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {workouts.map((workout) => (
            <Card key={workout.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Dumbbell className="h-5 w-5" />
                      {workout.name}
                    </CardTitle>
                    <CardDescription>
                      {workout.completedAt && (
                        <span className="flex items-center gap-1 mt-1">
                          <Clock className="h-3 w-3" />
                          Completed at {format(new Date(workout.completedAt), 'h:mm a')}
                        </span>
                      )}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {workout.exercises.map((exercise) => (
                    <div key={exercise.workoutExerciseId} className="border rounded-lg p-4">
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        {exercise.exerciseName}
                        <span className="text-xs text-muted-foreground font-normal">
                          ({exercise.exerciseCategory})
                        </span>
                      </h4>
                      <div className="space-y-2">
                        {exercise.sets.length > 0 ? (
                          <div className="grid grid-cols-1 gap-2">
                            {exercise.sets.map((set) => (
                              <div
                                key={set.id}
                                className="flex items-center gap-3 text-sm bg-muted/50 rounded p-2"
                              >
                                <span className="font-medium min-w-[60px]">Set {set.setNumber}</span>
                                {set.weight && set.reps && (
                                  <span className="flex items-center gap-1">
                                    <Weight className="h-3 w-3" />
                                    {set.weight} {set.weightUnit} × {set.reps} reps
                                  </span>
                                )}
                                {set.timeSeconds && (
                                  <span className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {Math.floor(set.timeSeconds / 60)}:
                                    {(set.timeSeconds % 60).toString().padStart(2, '0')}
                                  </span>
                                )}
                                {set.rir !== null && (
                                  <span className="text-muted-foreground">RIR: {set.rir}</span>
                                )}
                                {set.isCompleted && (
                                  <span className="ml-auto text-green-600 text-xs">✓ Completed</span>
                                )}
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">No sets recorded</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

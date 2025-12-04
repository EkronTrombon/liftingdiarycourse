import { auth } from '@clerk/nextjs/server'
import { redirect, notFound } from 'next/navigation'
import { getWorkout } from '@/data/workouts'
import EditWorkoutForm from './edit-workout-form'

interface EditWorkoutPageProps {
  params: Promise<{
    workoutId: string
  }>
}

export default async function EditWorkoutPage({ params }: EditWorkoutPageProps) {
  // Check authentication
  const session = await auth()
  if (!session?.userId) {
    redirect('/sign-in')
  }

  // Get workout ID from params
  const { workoutId } = await params
  const workoutIdNum = parseInt(workoutId, 10)

  // Validate workout ID
  if (isNaN(workoutIdNum)) {
    notFound()
  }

  // Fetch workout data
  const workout = await getWorkout(workoutIdNum, session.userId)

  // If workout not found or user doesn't have access
  if (!workout) {
    notFound()
  }

  return <EditWorkoutForm workout={workout} />
}

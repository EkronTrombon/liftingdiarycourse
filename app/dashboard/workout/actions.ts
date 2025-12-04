'use server'

import { z } from 'zod'
import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { createWorkout } from '@/data/workouts'

// Define Zod schema for validation
const createWorkoutSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name is too long'),
  scheduledFor: z.date(),
})

// Define typed parameters
type CreateWorkoutInput = z.infer<typeof createWorkoutSchema>

/**
 * Server action to create a new workout
 *
 * @param input - Validated workout data
 * @returns Success response with workout ID or error
 */
export async function createWorkoutAction(input: CreateWorkoutInput) {
  // Validate with Zod
  const result = createWorkoutSchema.safeParse(input)

  if (!result.success) {
    return {
      success: false,
      errors: result.error.flatten().fieldErrors,
    }
  }

  const validatedData = result.data

  // Check authentication
  const { userId } = await auth()
  if (!userId) {
    return {
      success: false,
      error: 'Unauthorized',
    }
  }

  try {
    // Call helper function in /data
    const workout = await createWorkout({
      userId,
      name: validatedData.name,
      scheduledFor: validatedData.scheduledFor,
    })

    // Revalidate affected paths
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/workout')

    return {
      success: true,
      workoutId: workout.id,
    }
  } catch (error) {
    console.error('Failed to create workout:', error)
    return {
      success: false,
      error: 'Failed to create workout. Please try again.',
    }
  }
}

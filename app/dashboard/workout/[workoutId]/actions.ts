'use server'

import { z } from 'zod'
import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { updateWorkout } from '@/data/workouts'

// Define Zod schema for validation
const updateWorkoutSchema = z.object({
  workoutId: z.number().int().positive(),
  name: z.string().min(1, 'Name is required').max(255, 'Name is too long'),
  scheduledFor: z.date(),
})

// Define typed parameters
type UpdateWorkoutInput = z.infer<typeof updateWorkoutSchema>

/**
 * Server action to update an existing workout
 *
 * @param input - Validated workout data
 * @returns Success response or error
 */
export async function updateWorkoutAction(input: UpdateWorkoutInput) {
  // Validate with Zod
  const result = updateWorkoutSchema.safeParse(input)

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
    await updateWorkout(validatedData.workoutId, userId, {
      name: validatedData.name,
      scheduledFor: validatedData.scheduledFor,
    })

    // Revalidate affected paths
    revalidatePath('/dashboard')
    revalidatePath('/dashboard/workout')
    revalidatePath(`/dashboard/workout/${validatedData.workoutId}`)

    return {
      success: true,
    }
  } catch (error) {
    console.error('Failed to update workout:', error)
    return {
      success: false,
      error: 'Failed to update workout. Please try again.',
    }
  }
}

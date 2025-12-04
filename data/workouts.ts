import { db } from '@/db'
import { workouts } from '@/db/schema'
import { eq, and, isNull } from 'drizzle-orm'

/**
 * Creates a new workout for a user
 *
 * @param data - Workout data including userId, name, and optional scheduledFor date
 * @returns The created workout
 */
export async function createWorkout(data: {
  userId: string
  name: string
  scheduledFor?: Date
  isTemplate?: boolean
}) {
  const [workout] = await db
    .insert(workouts)
    .values({
      userId: data.userId,
      name: data.name,
      scheduledFor: data.scheduledFor,
      isTemplate: data.isTemplate ?? false,
    })
    .returning()

  return workout
}

/**
 * Gets a single workout by ID
 *
 * @param workoutId - The ID of the workout to fetch
 * @param userId - The user ID to verify ownership
 * @returns The workout or null if not found
 */
export async function getWorkout(workoutId: number, userId: string) {
  const workout = await db.query.workouts.findFirst({
    where: and(
      eq(workouts.id, workoutId),
      eq(workouts.userId, userId),
      isNull(workouts.deletedAt)
    ),
  })

  return workout
}

/**
 * Updates an existing workout
 *
 * @param workoutId - The ID of the workout to update
 * @param userId - The user ID to verify ownership
 * @param data - The workout data to update
 * @returns The updated workout
 */
export async function updateWorkout(
  workoutId: number,
  userId: string,
  data: {
    name?: string
    scheduledFor?: Date
    startedAt?: Date
    completedAt?: Date
  }
) {
  const [workout] = await db
    .update(workouts)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId),
        isNull(workouts.deletedAt)
      )
    )
    .returning()

  if (!workout) {
    throw new Error('Workout not found or unauthorized')
  }

  return workout
}

/**
 * Soft deletes a workout
 *
 * @param workoutId - The ID of the workout to delete
 * @param userId - The user ID to verify ownership
 * @returns The deleted workout
 */
export async function deleteWorkout(workoutId: number, userId: string) {
  const [deleted] = await db
    .update(workouts)
    .set({
      deletedAt: new Date(),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId),
        isNull(workouts.deletedAt)
      )
    )
    .returning()

  if (!deleted) {
    throw new Error('Workout not found or unauthorized')
  }

  return deleted
}

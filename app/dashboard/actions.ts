'use server'

import { auth } from '@clerk/nextjs/server'
import { db, workouts, workoutExercises, exercises, sets } from '@/db'
import { eq, and, gte, lt, isNull, desc } from 'drizzle-orm'
import { startOfDay, endOfDay } from 'date-fns'

export async function getWorkoutsByDate(date: Date) {
  const { userId } = await auth()

  if (!userId) {
    throw new Error('Unauthorized')
  }

  const dayStart = startOfDay(date)
  const dayEnd = endOfDay(date)

  // Fetch workouts that were completed on the selected date
  const workoutsData = await db
    .select({
      id: workouts.id,
      name: workouts.name,
      isTemplate: workouts.isTemplate,
      scheduledFor: workouts.scheduledFor,
      startedAt: workouts.startedAt,
      completedAt: workouts.completedAt,
      createdAt: workouts.createdAt,
    })
    .from(workouts)
    .where(
      and(
        eq(workouts.userId, userId),
        isNull(workouts.deletedAt),
        eq(workouts.isTemplate, false),
        // Check if completedAt or scheduledFor falls within the selected day
        gte(workouts.completedAt, dayStart),
        lt(workouts.completedAt, dayEnd)
      )
    )
    .orderBy(desc(workouts.completedAt))

  // Fetch exercises and sets for each workout
  const workoutsWithDetails = await Promise.all(
    workoutsData.map(async (workout) => {
      const exercisesData = await db
        .select({
          workoutExerciseId: workoutExercises.id,
          order: workoutExercises.order,
          exerciseId: exercises.id,
          exerciseName: exercises.name,
          exerciseCategory: exercises.category,
        })
        .from(workoutExercises)
        .innerJoin(exercises, eq(workoutExercises.exerciseId, exercises.id))
        .where(eq(workoutExercises.workoutId, workout.id))
        .orderBy(workoutExercises.order)

      const exercisesWithSets = await Promise.all(
        exercisesData.map(async (exercise) => {
          const setsData = await db
            .select({
              id: sets.id,
              setNumber: sets.setNumber,
              reps: sets.reps,
              weight: sets.weight,
              weightUnit: sets.weightUnit,
              timeSeconds: sets.timeSeconds,
              distanceMeters: sets.distanceMeters,
              rir: sets.rir,
              isCompleted: sets.isCompleted,
            })
            .from(sets)
            .where(eq(sets.workoutExerciseId, exercise.workoutExerciseId))
            .orderBy(sets.setNumber)

          return {
            ...exercise,
            sets: setsData,
          }
        })
      )

      return {
        ...workout,
        exercises: exercisesWithSets,
      }
    })
  )

  return workoutsWithDetails
}

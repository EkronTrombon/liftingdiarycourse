import { db } from '@/db';
import { workouts } from '@/db/schema';
import { eq, and, gte, lt, isNull } from 'drizzle-orm';
import { startOfDay, endOfDay } from 'date-fns';

/**
 * Fetches all workouts for a specific user on a specific date
 * Includes all related exercises and sets data
 *
 * @param userId - Clerk user ID
 * @param date - The date to fetch workouts for
 * @returns Array of workouts with nested exercises and sets
 */
export async function getUserWorkoutsByDate(userId: string, date: Date) {
  const dayStart = startOfDay(date);
  const dayEnd = endOfDay(date);

  const userWorkouts = await db.query.workouts.findMany({
    where: and(
      eq(workouts.userId, userId),
      eq(workouts.isTemplate, false),
      isNull(workouts.deletedAt),
      gte(workouts.scheduledFor, dayStart),
      lt(workouts.scheduledFor, dayEnd)
    ),
    with: {
      workoutExercises: {
        orderBy: (workoutExercises, { asc }) => [asc(workoutExercises.order)],
        with: {
          exercise: true,
          sets: {
            orderBy: (sets, { asc }) => [asc(sets.setNumber)],
          },
        },
      },
    },
    orderBy: (workouts, { desc }) => [desc(workouts.createdAt)],
  });

  return userWorkouts;
}

import {
  pgTable,
  serial,
  varchar,
  text,
  boolean,
  integer,
  timestamp,
  decimal,
  index,
  unique,
} from 'drizzle-orm/pg-core';
import { relations, sql } from 'drizzle-orm';

// ============================================================================
// 1. EXERCISES TABLE (Master Exercise Library)
// ============================================================================
export const exercises = pgTable(
  'exercises',
  {
    id: serial('id').primaryKey(),
    name: varchar('name', { length: 255 }).notNull(),
    category: varchar('category', { length: 100 }).notNull(), // 'strength', 'cardio', 'flexibility'
    instructions: text('instructions'),
    videoUrl: varchar('video_url', { length: 500 }),
    isCustom: boolean('is_custom').default(false).notNull(),
    createdBy: varchar('created_by', { length: 255 }), // Clerk userId if custom, null if predefined
    deletedAt: timestamp('deleted_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    categoryIdx: index('exercises_category_idx').on(table.category),
    createdByIdx: index('exercises_created_by_idx').on(table.createdBy),
  })
);

// ============================================================================
// 2. WORKOUTS TABLE (Workouts & Templates)
// ============================================================================
export const workouts = pgTable(
  'workouts',
  {
    id: serial('id').primaryKey(),
    userId: varchar('user_id', { length: 255 }).notNull(), // Clerk user ID
    name: varchar('name', { length: 255 }).notNull(),
    isTemplate: boolean('is_template').default(false).notNull(),
    templateId: integer('template_id'), // Self-reference to workouts.id
    scheduledFor: timestamp('scheduled_for'),
    startedAt: timestamp('started_at'),
    completedAt: timestamp('completed_at'),
    deletedAt: timestamp('deleted_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    userIdIdx: index('workouts_user_id_idx').on(table.userId),
    isTemplateIdx: index('workouts_is_template_idx').on(table.isTemplate),
    templateIdIdx: index('workouts_template_id_idx').on(table.templateId),
    userScheduledIdx: index('workouts_user_scheduled_idx').on(
      table.userId,
      table.scheduledFor
    ),
    userTemplateIdx: index('workouts_user_template_idx').on(
      table.userId,
      table.isTemplate
    ),
  })
);

// ============================================================================
// 3. WORKOUT_EXERCISES TABLE (Join Table)
// ============================================================================
export const workoutExercises = pgTable(
  'workout_exercises',
  {
    id: serial('id').primaryKey(),
    workoutId: integer('workout_id')
      .notNull()
      .references(() => workouts.id, { onDelete: 'cascade' }),
    exerciseId: integer('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'restrict' }),
    order: integer('order').notNull(), // Order in workout (0, 1, 2...)
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    workoutIdIdx: index('workout_exercises_workout_id_idx').on(table.workoutId),
    exerciseIdIdx: index('workout_exercises_exercise_id_idx').on(table.exerciseId),
    uniqueWorkoutExerciseOrder: unique('workout_exercise_order_unique').on(
      table.workoutId,
      table.exerciseId,
      table.order
    ),
  })
);

// ============================================================================
// 4. SETS TABLE (Individual Set Data)
// ============================================================================
export const sets = pgTable(
  'sets',
  {
    id: serial('id').primaryKey(),
    workoutExerciseId: integer('workout_exercise_id')
      .notNull()
      .references(() => workoutExercises.id, { onDelete: 'cascade' }),
    setNumber: integer('set_number').notNull(), // 1, 2, 3...
    reps: integer('reps'),
    weight: decimal('weight', { precision: 6, scale: 2 }),
    weightUnit: varchar('weight_unit', { length: 10 }).default('kg').notNull(), // 'kg' or 'lbs'
    timeSeconds: integer('time_seconds'), // For timed exercises
    distanceMeters: decimal('distance_meters', { precision: 8, scale: 2 }), // For cardio
    rir: integer('rir'), // Reps in Reserve (0-5+)
    isCompleted: boolean('is_completed').default(false).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    workoutExerciseIdIdx: index('sets_workout_exercise_id_idx').on(
      table.workoutExerciseId
    ),
    workoutExerciseSetIdx: index('sets_workout_exercise_set_idx').on(
      table.workoutExerciseId,
      table.setNumber
    ),
  })
);

// ============================================================================
// 5. EXERCISE_METRICS TABLE (Metric Configuration)
// ============================================================================
export const exerciseMetrics = pgTable(
  'exercise_metrics',
  {
    id: serial('id').primaryKey(),
    exerciseId: integer('exercise_id')
      .notNull()
      .unique()
      .references(() => exercises.id, { onDelete: 'cascade' }),
    trackReps: boolean('track_reps').default(true).notNull(),
    trackWeight: boolean('track_weight').default(true).notNull(),
    trackTime: boolean('track_time').default(false).notNull(),
    trackDistance: boolean('track_distance').default(false).notNull(),
    trackRpe: boolean('track_rpe').default(true).notNull(),
    trackRir: boolean('track_rir').default(true).notNull(),
    defaultRestSeconds: integer('default_rest_seconds').default(90).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    exerciseIdIdx: index('exercise_metrics_exercise_id_idx').on(table.exerciseId),
  })
);

// ============================================================================
// 6. PERSONAL_RECORDS TABLE (User PRs)
// ============================================================================
export const personalRecords = pgTable(
  'personal_records',
  {
    id: serial('id').primaryKey(),
    userId: varchar('user_id', { length: 255 }).notNull(), // Clerk user ID
    exerciseId: integer('exercise_id')
      .notNull()
      .references(() => exercises.id, { onDelete: 'cascade' }),
    recordType: varchar('record_type', { length: 50 }).notNull(), // 'max_weight', 'max_reps', 'max_distance', 'best_time'
    value: decimal('value', { precision: 10, scale: 2 }).notNull(),
    unit: varchar('unit', { length: 20 }), // 'kg', 'lbs', 'reps', 'meters', 'seconds'
    setId: integer('set_id').references(() => sets.id, { onDelete: 'set null' }),
    achievedAt: timestamp('achieved_at').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => ({
    userExerciseRecordIdx: index('personal_records_user_exercise_record_idx').on(
      table.userId,
      table.exerciseId,
      table.recordType
    ),
    setIdIdx: index('personal_records_set_id_idx').on(table.setId),
    uniqueUserExerciseRecord: unique('personal_records_unique').on(
      table.userId,
      table.exerciseId,
      table.recordType
    ),
  })
);

// ============================================================================
// 7. WORKOUT_TAGS TABLE (Workout Organization)
// ============================================================================
export const workoutTags = pgTable(
  'workout_tags',
  {
    id: serial('id').primaryKey(),
    workoutId: integer('workout_id')
      .notNull()
      .references(() => workouts.id, { onDelete: 'cascade' }),
    tag: varchar('tag', { length: 50 }).notNull(), // 'push', 'pull', 'legs', 'upper', 'lower'
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => ({
    workoutTagIdx: index('workout_tags_workout_tag_idx').on(
      table.workoutId,
      table.tag
    ),
    tagIdx: index('workout_tags_tag_idx').on(table.tag),
  })
);

// ============================================================================
// RELATIONS (For Drizzle ORM Query API)
// ============================================================================

export const exercisesRelations = relations(exercises, ({ many, one }) => ({
  workoutExercises: many(workoutExercises),
  metrics: one(exerciseMetrics, {
    fields: [exercises.id],
    references: [exerciseMetrics.exerciseId],
  }),
  personalRecords: many(personalRecords),
}));

export const workoutsRelations = relations(workouts, ({ many, one }) => ({
  workoutExercises: many(workoutExercises),
  tags: many(workoutTags),
  template: one(workouts, {
    fields: [workouts.templateId],
    references: [workouts.id],
  }),
}));

export const workoutExercisesRelations = relations(
  workoutExercises,
  ({ one, many }) => ({
    workout: one(workouts, {
      fields: [workoutExercises.workoutId],
      references: [workouts.id],
    }),
    exercise: one(exercises, {
      fields: [workoutExercises.exerciseId],
      references: [exercises.id],
    }),
    sets: many(sets),
  })
);

export const setsRelations = relations(sets, ({ one, many }) => ({
  workoutExercise: one(workoutExercises, {
    fields: [sets.workoutExerciseId],
    references: [workoutExercises.id],
  }),
  personalRecords: many(personalRecords),
}));

export const exerciseMetricsRelations = relations(exerciseMetrics, ({ one }) => ({
  exercise: one(exercises, {
    fields: [exerciseMetrics.exerciseId],
    references: [exercises.id],
  }),
}));

export const personalRecordsRelations = relations(personalRecords, ({ one }) => ({
  exercise: one(exercises, {
    fields: [personalRecords.exerciseId],
    references: [exercises.id],
  }),
  set: one(sets, {
    fields: [personalRecords.setId],
    references: [sets.id],
  }),
}));

export const workoutTagsRelations = relations(workoutTags, ({ one }) => ({
  workout: one(workouts, {
    fields: [workoutTags.workoutId],
    references: [workouts.id],
  }),
}));

# Data Mutation Coding Standards

This document outlines the strict data mutation coding standards for the Lifting Diary Course project. **All developers MUST adhere to these guidelines without exception.**

---

## ⚠️ CRITICAL: Three-Layer Architecture

**ALL data mutations in this application MUST follow a strict three-layer architecture:**

1. **Server Actions** (in `actions.ts` files) - Entry point with validation
2. **Helper Functions** (in `/data` directory) - Database logic
3. **Drizzle ORM** - Database queries (no raw SQL)

### Architecture Flow

```
User Interaction
    ↓
Server Action (actions.ts) - Validates with Zod
    ↓
Helper Function (/data) - Business logic
    ↓
Drizzle ORM - Database mutation
```

---

## Server Actions Requirements

### ⚠️ Mandatory Rules

1. ✅ **MUST** be in colocated `actions.ts` files
2. ✅ **MUST** have typed parameters (NOT FormData)
3. ✅ **MUST** validate all parameters with Zod
4. ✅ **MUST** check user authentication
5. ✅ **MUST** call helper functions in `/data` directory
6. ❌ **MUST NOT** directly call database
7. ❌ **MUST NOT** use FormData as parameter type
8. ❌ **MUST NOT** skip validation

### File Organization

Server actions MUST be colocated with the features they support:

```
app/
├── dashboard/
│   ├── workouts/
│   │   ├── actions.ts          ← Server actions for workouts
│   │   ├── page.tsx             ← Workout page
│   │   └── [id]/
│   │       ├── actions.ts       ← Server actions for single workout
│   │       └── page.tsx         ← Single workout page
│   └── exercises/
│       ├── actions.ts           ← Server actions for exercises
│       └── page.tsx             ← Exercises page
```

---

## Server Action Pattern

### ✅ CORRECT Pattern

```typescript
// app/dashboard/workouts/actions.ts
'use server'

import { z } from 'zod'
import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { createWorkout } from '@/data/workouts'

// 1. Define Zod schema for validation
const createWorkoutSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  date: z.date(),
  notes: z.string().max(500).optional(),
})

// 2. Define typed parameters (NOT FormData)
type CreateWorkoutInput = z.infer<typeof createWorkoutSchema>

// 3. Server action with typed params
export async function createWorkoutAction(input: CreateWorkoutInput) {
  // 4. Validate with Zod
  const validatedData = createWorkoutSchema.parse(input)

  // 5. Check authentication
  const { userId } = await auth()
  if (!userId) {
    throw new Error('Unauthorized')
  }

  // 6. Call helper function in /data
  const workout = await createWorkout({
    userId,
    name: validatedData.name,
    date: validatedData.date,
    notes: validatedData.notes,
  })

  // 7. Revalidate affected paths
  revalidatePath('/dashboard/workouts')

  return { success: true, workoutId: workout.id }
}
```

### ❌ INCORRECT Patterns

```typescript
// ❌ WRONG - Using FormData type
export async function createWorkoutAction(formData: FormData) {
  const name = formData.get('name') as string
  // This is prohibited!
}

// ❌ WRONG - No Zod validation
export async function createWorkoutAction(input: { name: string }) {
  // Missing validation!
  const workout = await createWorkout(input)
}

// ❌ WRONG - Direct database access
export async function createWorkoutAction(input: CreateWorkoutInput) {
  const validatedData = createWorkoutSchema.parse(input)

  // Directly calling db instead of helper function!
  const workout = await db.insert(workouts).values(validatedData)
}

// ❌ WRONG - No authentication check
export async function createWorkoutAction(input: CreateWorkoutInput) {
  const validatedData = createWorkoutSchema.parse(input)

  // Missing userId check - security vulnerability!
  const workout = await createWorkout(validatedData)
}
```

---

## Zod Validation Requirements

### ⚠️ Every Server Action MUST Validate

**NO EXCEPTIONS**: Every server action must validate its input using Zod schemas.

### Basic Validation Pattern

```typescript
'use server'

import { z } from 'zod'

// Define schema
const updateWorkoutSchema = z.object({
  workoutId: z.string().uuid(),
  name: z.string().min(1).max(100),
  date: z.date(),
})

// Infer type from schema
type UpdateWorkoutInput = z.infer<typeof updateWorkoutSchema>

export async function updateWorkoutAction(input: UpdateWorkoutInput) {
  // Validate - will throw ZodError if invalid
  const validatedData = updateWorkoutSchema.parse(input)

  // ... rest of action
}
```

### Common Zod Validations

```typescript
import { z } from 'zod'

// String validations
z.string().min(1, 'Required')
z.string().max(100, 'Too long')
z.string().email('Invalid email')
z.string().url('Invalid URL')
z.string().uuid('Invalid ID')

// Number validations
z.number().min(0)
z.number().max(1000)
z.number().int('Must be integer')
z.number().positive('Must be positive')

// Date validations
z.date()
z.date().min(new Date('2020-01-01'))
z.date().max(new Date())

// Optional fields
z.string().optional()
z.string().nullable()
z.string().nullish() // optional + nullable

// Arrays
z.array(z.string())
z.array(z.object({ name: z.string() }))

// Enums
z.enum(['beginner', 'intermediate', 'advanced'])

// Objects
z.object({
  name: z.string(),
  sets: z.number(),
})
```

### Complex Validation Example

```typescript
'use server'

import { z } from 'zod'
import { auth } from '@clerk/nextjs/server'
import { createWorkoutWithExercises } from '@/data/workouts'

const exerciseSchema = z.object({
  exerciseId: z.string().uuid(),
  sets: z.number().min(1).max(10),
  reps: z.number().min(1).max(100),
  weight: z.number().min(0).max(1000).optional(),
  notes: z.string().max(200).optional(),
})

const createWorkoutWithExercisesSchema = z.object({
  name: z.string().min(1).max(100),
  date: z.date(),
  exercises: z.array(exerciseSchema).min(1, 'At least one exercise required'),
  notes: z.string().max(500).optional(),
})

type CreateWorkoutWithExercisesInput = z.infer<typeof createWorkoutWithExercisesSchema>

export async function createWorkoutWithExercisesAction(
  input: CreateWorkoutWithExercisesInput
) {
  // Validate entire nested structure
  const validatedData = createWorkoutWithExercisesSchema.parse(input)

  const { userId } = await auth()
  if (!userId) throw new Error('Unauthorized')

  const workout = await createWorkoutWithExercises({
    userId,
    ...validatedData,
  })

  revalidatePath('/dashboard/workouts')

  return { success: true, workoutId: workout.id }
}
```

### Safe Parsing Pattern

For better error handling, use `safeParse` instead of `parse`:

```typescript
'use server'

import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1),
})

export async function createWorkoutAction(input: unknown) {
  // Use safeParse for better error handling
  const result = schema.safeParse(input)

  if (!result.success) {
    return {
      success: false,
      error: result.error.format(),
    }
  }

  // result.data is now typed and validated
  const validatedData = result.data

  // ... rest of action
}
```

---

## Helper Functions in `/data`

### ⚠️ All Database Operations MUST Use Helper Functions

**NEVER call the database directly from server actions.** All database mutations must go through helper functions in the `/data` directory.

### File Organization

```
data/
├── workouts.ts              ← Workout mutations
├── exercises.ts             ← Exercise mutations
├── workout-exercises.ts     ← Workout-exercise relationship mutations
└── user-settings.ts         ← User settings mutations
```

### ✅ CORRECT Helper Function Pattern

```typescript
// data/workouts.ts
import { db } from '@/db'
import { workouts } from '@/db/schema'
import { eq, and } from 'drizzle-orm'

export async function createWorkout(data: {
  userId: string
  name: string
  date: Date
  notes?: string
}) {
  const [workout] = await db
    .insert(workouts)
    .values({
      userId: data.userId,
      name: data.name,
      date: data.date,
      notes: data.notes,
    })
    .returning()

  return workout
}

export async function updateWorkout(
  workoutId: string,
  userId: string,
  data: {
    name?: string
    date?: Date
    notes?: string
  }
) {
  // CRITICAL: Always filter by userId for security
  const [workout] = await db
    .update(workouts)
    .set({
      name: data.name,
      date: data.date,
      notes: data.notes,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId) // ← REQUIRED for security
      )
    )
    .returning()

  if (!workout) {
    throw new Error('Workout not found or unauthorized')
  }

  return workout
}

export async function deleteWorkout(workoutId: string, userId: string) {
  // CRITICAL: Always filter by userId for security
  const [deleted] = await db
    .delete(workouts)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId) // ← REQUIRED for security
      )
    )
    .returning()

  if (!deleted) {
    throw new Error('Workout not found or unauthorized')
  }

  return deleted
}
```

### ❌ INCORRECT Helper Function Patterns

```typescript
// ❌ WRONG - Not filtering by userId
export async function updateWorkout(workoutId: string, data: any) {
  // Security vulnerability! Not checking userId!
  const workout = await db
    .update(workouts)
    .set(data)
    .where(eq(workouts.id, workoutId))
    .returning()

  return workout
}

// ❌ WRONG - Using raw SQL
export async function createWorkout(data: any) {
  // Raw SQL is prohibited!
  const result = await db.execute(
    sql`INSERT INTO workouts (name, user_id) VALUES (${data.name}, ${data.userId})`
  )
  return result
}

// ❌ WRONG - Not using typed parameters
export async function createWorkout(data: any) {
  // Use proper TypeScript types!
  return await db.insert(workouts).values(data)
}
```

---

## Complete CRUD Example

### Database Schema

```typescript
// db/schema.ts
import { pgTable, uuid, text, timestamp } from 'drizzle-orm/pg-core'

export const workouts = pgTable('workouts', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  date: timestamp('date').notNull(),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})
```

### Helper Functions

```typescript
// data/workouts.ts
import { db } from '@/db'
import { workouts } from '@/db/schema'
import { eq, and } from 'drizzle-orm'

// CREATE
export async function createWorkout(data: {
  userId: string
  name: string
  date: Date
  notes?: string
}) {
  const [workout] = await db
    .insert(workouts)
    .values(data)
    .returning()

  return workout
}

// UPDATE
export async function updateWorkout(
  workoutId: string,
  userId: string,
  data: {
    name?: string
    date?: Date
    notes?: string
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
        eq(workouts.userId, userId)
      )
    )
    .returning()

  if (!workout) {
    throw new Error('Workout not found or unauthorized')
  }

  return workout
}

// DELETE
export async function deleteWorkout(workoutId: string, userId: string) {
  const [deleted] = await db
    .delete(workouts)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId)
      )
    )
    .returning()

  if (!deleted) {
    throw new Error('Workout not found or unauthorized')
  }

  return deleted
}
```

### Server Actions

```typescript
// app/dashboard/workouts/actions.ts
'use server'

import { z } from 'zod'
import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import {
  createWorkout,
  updateWorkout,
  deleteWorkout,
} from '@/data/workouts'

// CREATE
const createWorkoutSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  date: z.date(),
  notes: z.string().max(500).optional(),
})

type CreateWorkoutInput = z.infer<typeof createWorkoutSchema>

export async function createWorkoutAction(input: CreateWorkoutInput) {
  const validatedData = createWorkoutSchema.parse(input)

  const { userId } = await auth()
  if (!userId) throw new Error('Unauthorized')

  const workout = await createWorkout({
    userId,
    ...validatedData,
  })

  revalidatePath('/dashboard/workouts')

  return { success: true, workoutId: workout.id }
}

// UPDATE
const updateWorkoutSchema = z.object({
  workoutId: z.string().uuid(),
  name: z.string().min(1).max(100).optional(),
  date: z.date().optional(),
  notes: z.string().max(500).optional(),
})

type UpdateWorkoutInput = z.infer<typeof updateWorkoutSchema>

export async function updateWorkoutAction(input: UpdateWorkoutInput) {
  const validatedData = updateWorkoutSchema.parse(input)

  const { userId } = await auth()
  if (!userId) throw new Error('Unauthorized')

  const { workoutId, ...updateData } = validatedData

  await updateWorkout(workoutId, userId, updateData)

  revalidatePath('/dashboard/workouts')
  revalidatePath(`/dashboard/workouts/${workoutId}`)

  return { success: true }
}

// DELETE
const deleteWorkoutSchema = z.object({
  workoutId: z.string().uuid(),
})

type DeleteWorkoutInput = z.infer<typeof deleteWorkoutSchema>

export async function deleteWorkoutAction(input: DeleteWorkoutInput) {
  const validatedData = deleteWorkoutSchema.parse(input)

  const { userId } = await auth()
  if (!userId) throw new Error('Unauthorized')

  await deleteWorkout(validatedData.workoutId, userId)

  revalidatePath('/dashboard/workouts')

  return { success: true }
}
```

### Usage in Component

```typescript
// app/dashboard/workouts/new/page.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createWorkoutAction } from '../actions'

export default function NewWorkoutPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [date, setDate] = useState(new Date())

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    try {
      const result = await createWorkoutAction({
        name,
        date,
      })

      if (result.success) {
        // Handle navigation client-side
        router.push(`/dashboard/workouts/${result.workoutId}`)
      }
    } catch (error) {
      console.error('Failed to create workout:', error)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <Label htmlFor="name">Workout Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <Button type="submit">Create Workout</Button>
    </form>
  )
}
```

---

## 🔒 Security Requirements

### Critical Security Checklist

Every data mutation MUST:

1. ✅ Validate input with Zod
2. ✅ Check user authentication (`auth()`)
3. ✅ Filter by `userId` to ensure data isolation
4. ✅ Validate resource ownership before updates/deletes
5. ❌ NEVER trust client input without validation
6. ❌ NEVER skip userId filtering

### Resource Ownership Validation

```typescript
// ✅ CORRECT - Validating ownership before update
export async function updateWorkout(
  workoutId: string,
  userId: string,
  data: any
) {
  // The WHERE clause ensures the user owns this workout
  const [workout] = await db
    .update(workouts)
    .set(data)
    .where(
      and(
        eq(workouts.id, workoutId),
        eq(workouts.userId, userId) // ← Prevents unauthorized access
      )
    )
    .returning()

  // If no workout returned, user doesn't own it
  if (!workout) {
    throw new Error('Workout not found or unauthorized')
  }

  return workout
}
```

```typescript
// ❌ WRONG - Not validating ownership
export async function updateWorkout(workoutId: string, data: any) {
  // Security vulnerability! Any user can update any workout!
  const [workout] = await db
    .update(workouts)
    .set(data)
    .where(eq(workouts.id, workoutId))
    .returning()

  return workout
}
```

---

## Error Handling

### Validation Errors

```typescript
'use server'

import { z } from 'zod'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
})

export async function createWorkoutAction(input: unknown) {
  // Use safeParse for graceful error handling
  const result = schema.safeParse(input)

  if (!result.success) {
    return {
      success: false,
      errors: result.error.flatten().fieldErrors,
    }
  }

  try {
    // ... mutation logic
    return { success: true }
  } catch (error) {
    return {
      success: false,
      error: 'Failed to create workout',
    }
  }
}
```

### Database Errors

```typescript
'use server'

import { createWorkout } from '@/data/workouts'

export async function createWorkoutAction(input: CreateWorkoutInput) {
  const validatedData = schema.parse(input)

  const { userId } = await auth()
  if (!userId) {
    return { success: false, error: 'Unauthorized' }
  }

  try {
    const workout = await createWorkout({
      userId,
      ...validatedData,
    })

    revalidatePath('/dashboard/workouts')
    return { success: true, workoutId: workout.id }
  } catch (error) {
    console.error('Failed to create workout:', error)
    return {
      success: false,
      error: 'Failed to create workout. Please try again.',
    }
  }
}
```

---

## Cache Revalidation

### Always Revalidate After Mutations

After every successful mutation, revalidate affected paths:

```typescript
'use server'

import { revalidatePath } from 'next/cache'

export async function createWorkoutAction(input: CreateWorkoutInput) {
  // ... validation and mutation

  // Revalidate list page
  revalidatePath('/dashboard/workouts')

  // Revalidate detail page if applicable
  revalidatePath(`/dashboard/workouts/${workout.id}`)

  return { success: true }
}
```

### Common Revalidation Patterns

```typescript
// After CREATE - revalidate list page
revalidatePath('/dashboard/workouts')

// After UPDATE - revalidate list and detail pages
revalidatePath('/dashboard/workouts')
revalidatePath(`/dashboard/workouts/${workoutId}`)

// After DELETE - revalidate list page
revalidatePath('/dashboard/workouts')

// Revalidate related pages
revalidatePath('/dashboard') // Main dashboard
revalidatePath('/dashboard/stats') // Stats page if it shows workout data
```

---

## Prohibited Patterns

### ❌ DO NOT Use redirect() in Server Actions

**NEVER use `redirect()` from `next/navigation` in server actions.**

The `redirect()` function throws a special error (`NEXT_REDIRECT`) that causes issues when caught in try-catch blocks and complicates error handling in server actions.

```typescript
// ❌ WRONG - Using redirect() in server action
'use server'

import { redirect } from 'next/navigation'

export async function createWorkoutAction(input: CreateWorkoutInput) {
  const validatedData = createWorkoutSchema.parse(input)

  const { userId } = await auth()
  if (!userId) throw new Error('Unauthorized')

  const workout = await createWorkout({
    userId,
    ...validatedData,
  })

  revalidatePath('/dashboard/workouts')
  redirect(`/dashboard/workouts/${workout.id}`) // ❌ Don't do this!
}

// ✅ CORRECT - Return success and redirect client-side
'use server'

export async function createWorkoutAction(input: CreateWorkoutInput) {
  const validatedData = createWorkoutSchema.parse(input)

  const { userId } = await auth()
  if (!userId) throw new Error('Unauthorized')

  const workout = await createWorkout({
    userId,
    ...validatedData,
  })

  revalidatePath('/dashboard/workouts')

  // Return success response - let client handle navigation
  return { success: true, workoutId: workout.id }
}
```

**Client-side handling:**

```typescript
'use client'

import { useRouter } from 'next/navigation'
import { createWorkoutAction } from './actions'

export default function NewWorkoutPage() {
  const router = useRouter()

  async function handleSubmit(data: CreateWorkoutInput) {
    try {
      const result = await createWorkoutAction(data)

      if (result.success) {
        // ✅ Handle navigation client-side
        router.push(`/dashboard/workouts/${result.workoutId}`)
      }
    } catch (error) {
      console.error('Failed to create workout:', error)
    }
  }

  // ... rest of component
}
```

### ❌ DO NOT Use FormData Type

```typescript
// ❌ WRONG - Using FormData
export async function createWorkoutAction(formData: FormData) {
  const name = formData.get('name') as string
  // This is prohibited!
}

// ✅ CORRECT - Using typed parameters
type CreateWorkoutInput = {
  name: string
  date: Date
}

export async function createWorkoutAction(input: CreateWorkoutInput) {
  // This is the correct approach
}
```

### ❌ DO NOT Skip Validation

```typescript
// ❌ WRONG - No validation
export async function createWorkoutAction(input: any) {
  const workout = await createWorkout(input)
  return workout
}

// ✅ CORRECT - Zod validation
export async function createWorkoutAction(input: CreateWorkoutInput) {
  const validatedData = createWorkoutSchema.parse(input)
  const workout = await createWorkout(validatedData)
  return workout
}
```

### ❌ DO NOT Call Database Directly

```typescript
// ❌ WRONG - Direct database call
export async function createWorkoutAction(input: CreateWorkoutInput) {
  const validatedData = createWorkoutSchema.parse(input)

  // Don't call db directly!
  const workout = await db.insert(workouts).values(validatedData)

  return workout
}

// ✅ CORRECT - Use helper function
export async function createWorkoutAction(input: CreateWorkoutInput) {
  const validatedData = createWorkoutSchema.parse(input)

  // Call helper function
  const workout = await createWorkout(validatedData)

  return workout
}
```

### ❌ DO NOT Use API Routes for Mutations

```typescript
// ❌ WRONG - Using API route for mutation
// app/api/workouts/route.ts
export async function POST(request: Request) {
  const body = await request.json()
  const workout = await createWorkout(body)
  return Response.json(workout)
}

// ✅ CORRECT - Use server action
// app/dashboard/workouts/actions.ts
'use server'

export async function createWorkoutAction(input: CreateWorkoutInput) {
  const validatedData = createWorkoutSchema.parse(input)
  const workout = await createWorkout(validatedData)
  return workout
}
```

---

## Summary Checklist

Before implementing any data mutation:

- [ ] Is my server action in a colocated `actions.ts` file?
- [ ] Have I defined typed parameters (NOT FormData)?
- [ ] Have I created a Zod schema for validation?
- [ ] Am I validating input with `schema.parse()` or `schema.safeParse()`?
- [ ] Am I checking user authentication with `auth()`?
- [ ] Have I created a helper function in `/data`?
- [ ] Is my helper function filtering by `userId`?
- [ ] Am I using Drizzle ORM (not raw SQL)?
- [ ] Am I revalidating affected paths after mutation?
- [ ] Am I handling errors gracefully?

**If you cannot check ALL boxes, your implementation violates project standards and must be refactored.**

---

## Quick Reference

### Server Action Template

```typescript
'use server'

import { z } from 'zod'
import { auth } from '@clerk/nextjs/server'
import { revalidatePath } from 'next/cache'
import { helperFunction } from '@/data/resource'

const schema = z.object({
  field: z.string().min(1),
})

type Input = z.infer<typeof schema>

export async function myAction(input: Input) {
  const validatedData = schema.parse(input)

  const { userId } = await auth()
  if (!userId) throw new Error('Unauthorized')

  const result = await helperFunction({
    userId,
    ...validatedData,
  })

  revalidatePath('/path')

  return { success: true, data: result }
}
```

### Helper Function Template

```typescript
import { db } from '@/db'
import { table } from '@/db/schema'
import { eq, and } from 'drizzle-orm'

export async function mutateResource(
  resourceId: string,
  userId: string,
  data: {
    field: string
  }
) {
  const [result] = await db
    .update(table)
    .set(data)
    .where(
      and(
        eq(table.id, resourceId),
        eq(table.userId, userId)
      )
    )
    .returning()

  if (!result) {
    throw new Error('Resource not found or unauthorized')
  }

  return result
}
```

---

**These standards are strict and mandatory. Any PR that violates these guidelines will be rejected.**

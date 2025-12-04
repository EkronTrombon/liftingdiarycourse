# Server Components Coding Standards

This document outlines the strict server component coding standards for the Lifting Diary Course project. **All developers MUST adhere to these guidelines without exception.**

---

## ⚠️ CRITICAL: Next.js 15 Async Params

**This is a Next.js 15+ project. The `params` prop is NOW A PROMISE and MUST be awaited.**

### Mandatory Rule

In Next.js 15, the `params` and `searchParams` props in Server Components are **promises** that MUST be awaited before accessing their values.

- ✅ **DO**: Always `await params` before accessing properties
- ✅ **DO**: Always `await searchParams` before accessing properties
- ❌ **DO NOT**: Access `params` or `searchParams` properties without awaiting
- ❌ **DO NOT**: Use the old synchronous pattern from Next.js 14

---

## Params Access Pattern

### ✅ CORRECT Pattern (Next.js 15+)

```typescript
// app/dashboard/workout/[workoutId]/page.tsx
interface WorkoutPageProps {
  params: Promise<{
    workoutId: string
  }>
}

export default async function WorkoutPage({ params }: WorkoutPageProps) {
  // ✅ CORRECT - Await params before accessing properties
  const { workoutId } = await params

  // Now you can use workoutId
  const workout = await getWorkout(workoutId)

  return <div>{workout.name}</div>
}
```

### ✅ CORRECT Pattern with searchParams

```typescript
// app/dashboard/workouts/page.tsx
interface WorkoutsPageProps {
  searchParams: Promise<{
    page?: string
    sort?: string
  }>
}

export default async function WorkoutsPage({ searchParams }: WorkoutsPageProps) {
  // ✅ CORRECT - Await searchParams before accessing properties
  const { page, sort } = await searchParams

  const workouts = await getWorkouts({
    page: page ? parseInt(page) : 1,
    sort: sort || 'date'
  })

  return <div>{/* ... */}</div>
}
```

### ✅ CORRECT Pattern with both params and searchParams

```typescript
// app/dashboard/workout/[workoutId]/exercises/page.tsx
interface WorkoutExercisesPageProps {
  params: Promise<{
    workoutId: string
  }>
  searchParams: Promise<{
    filter?: string
  }>
}

export default async function WorkoutExercisesPage({
  params,
  searchParams
}: WorkoutExercisesPageProps) {
  // ✅ CORRECT - Await both params and searchParams
  const { workoutId } = await params
  const { filter } = await searchParams

  const exercises = await getWorkoutExercises(workoutId, filter)

  return <div>{/* ... */}</div>
}
```

---

## ❌ INCORRECT Patterns

### ❌ WRONG - Not awaiting params

```typescript
// ❌ WRONG - This will cause a TypeScript error
interface WorkoutPageProps {
  params: Promise<{
    workoutId: string
  }>
}

export default async function WorkoutPage({ params }: WorkoutPageProps) {
  // ❌ ERROR - Cannot access property of Promise without awaiting
  const workoutId = params.workoutId

  return <div>{workoutId}</div>
}
```

### ❌ WRONG - Using synchronous params type (Next.js 14 pattern)

```typescript
// ❌ WRONG - Incorrect type definition for Next.js 15
interface WorkoutPageProps {
  params: {  // ❌ Missing Promise wrapper
    workoutId: string
  }
}

export default async function WorkoutPage({ params }: WorkoutPageProps) {
  const { workoutId } = params

  return <div>{workoutId}</div>
}
```

### ❌ WRONG - Accessing params properties directly

```typescript
// ❌ WRONG - Trying to destructure Promise directly
export default async function WorkoutPage({
  params: { workoutId } // ❌ Cannot destructure Promise
}: WorkoutPageProps) {
  return <div>{workoutId}</div>
}
```

---

## Type Definitions

### Required Type Pattern

Always define your props interface with `params` and `searchParams` as Promises:

```typescript
// ✅ CORRECT - Params is a Promise
interface PageProps {
  params: Promise<{
    id: string
    slug?: string
  }>
  searchParams: Promise<{
    [key: string]: string | string[] | undefined
  }>
}
```

### Multiple Dynamic Segments

```typescript
// app/dashboard/workout/[workoutId]/exercise/[exerciseId]/page.tsx
interface ExercisePageProps {
  params: Promise<{
    workoutId: string
    exerciseId: string
  }>
}

export default async function ExercisePage({ params }: ExercisePageProps) {
  // ✅ CORRECT - Await params once, destructure all values
  const { workoutId, exerciseId } = await params

  const exercise = await getWorkoutExercise(workoutId, exerciseId)

  return <div>{exercise.name}</div>
}
```

---

## Common Patterns

### Pattern 1: ID Parsing and Validation

```typescript
interface WorkoutPageProps {
  params: Promise<{
    workoutId: string
  }>
}

export default async function WorkoutPage({ params }: WorkoutPageProps) {
  // ✅ Await params first
  const { workoutId } = await params

  // Parse and validate ID
  const workoutIdNum = parseInt(workoutId, 10)

  if (isNaN(workoutIdNum)) {
    notFound()
  }

  // Use validated ID
  const workout = await getWorkout(workoutIdNum)

  return <div>{workout.name}</div>
}
```

### Pattern 2: Multiple Async Operations

```typescript
export default async function WorkoutPage({ params }: WorkoutPageProps) {
  // ✅ Await params first
  const { workoutId } = await params

  // Authentication check
  const session = await auth()
  if (!session?.userId) {
    redirect('/sign-in')
  }

  // Parse ID
  const workoutIdNum = parseInt(workoutId, 10)
  if (isNaN(workoutIdNum)) {
    notFound()
  }

  // Fetch data
  const workout = await getWorkout(workoutIdNum, session.userId)
  if (!workout) {
    notFound()
  }

  return <WorkoutDetails workout={workout} />
}
```

### Pattern 3: Optional Search Parameters

```typescript
interface WorkoutsPageProps {
  searchParams: Promise<{
    page?: string
    sort?: string
    filter?: string
  }>
}

export default async function WorkoutsPage({ searchParams }: WorkoutsPageProps) {
  // ✅ Await searchParams
  const params = await searchParams

  // Provide defaults for optional parameters
  const page = params.page ? parseInt(params.page) : 1
  const sort = params.sort || 'date'
  const filter = params.filter

  const workouts = await getWorkouts({ page, sort, filter })

  return <div>{/* ... */}</div>
}
```

---

## generateMetadata Function

The `generateMetadata` function also receives params and searchParams as Promises:

### ✅ CORRECT Pattern

```typescript
import type { Metadata } from 'next'

interface WorkoutPageProps {
  params: Promise<{
    workoutId: string
  }>
}

export async function generateMetadata({
  params
}: WorkoutPageProps): Promise<Metadata> {
  // ✅ CORRECT - Await params in generateMetadata
  const { workoutId } = await params

  const workout = await getWorkout(workoutId)

  return {
    title: workout.name,
    description: `View and edit your ${workout.name} workout`,
  }
}

export default async function WorkoutPage({ params }: WorkoutPageProps) {
  const { workoutId } = await params

  // ... rest of component
}
```

---

## generateStaticParams Function

When using `generateStaticParams`, you still need to await params in your page component:

### ✅ CORRECT Pattern

```typescript
// Generate static paths
export async function generateStaticParams() {
  const workouts = await getAllWorkouts()

  return workouts.map((workout) => ({
    workoutId: workout.id.toString(),
  }))
}

// Page component still awaits params
export default async function WorkoutPage({ params }: WorkoutPageProps) {
  // ✅ CORRECT - Still await params even with generateStaticParams
  const { workoutId } = await params

  const workout = await getWorkout(workoutId)

  return <div>{workout.name}</div>
}
```

---

## Layout Components

Layouts also receive params as a Promise:

### ✅ CORRECT Pattern

```typescript
// app/dashboard/workout/[workoutId]/layout.tsx
interface WorkoutLayoutProps {
  children: React.ReactNode
  params: Promise<{
    workoutId: string
  }>
}

export default async function WorkoutLayout({
  children,
  params
}: WorkoutLayoutProps) {
  // ✅ CORRECT - Await params in layout
  const { workoutId } = await params

  const workout = await getWorkout(workoutId)

  return (
    <div>
      <header>{workout.name}</header>
      <main>{children}</main>
    </div>
  )
}
```

---

## Error Handling

### Pattern: Handling Invalid Params

```typescript
export default async function WorkoutPage({ params }: WorkoutPageProps) {
  // Await params
  const { workoutId } = await params

  // Validate format
  const workoutIdNum = parseInt(workoutId, 10)
  if (isNaN(workoutIdNum) || workoutIdNum <= 0) {
    notFound()
  }

  // Check authentication
  const session = await auth()
  if (!session?.userId) {
    redirect('/sign-in')
  }

  // Fetch with error handling
  const workout = await getWorkout(workoutIdNum, session.userId)

  // Handle not found
  if (!workout) {
    notFound()
  }

  return <div>{workout.name}</div>
}
```

---

## Route Handlers (API Routes)

Route handlers also receive params as a Promise:

### ✅ CORRECT Pattern

```typescript
// app/api/workouts/[workoutId]/route.ts
interface RouteContext {
  params: Promise<{
    workoutId: string
  }>
}

export async function GET(
  request: Request,
  context: RouteContext
) {
  // ✅ CORRECT - Await params in route handler
  const { workoutId } = await context.params

  const workout = await getWorkout(workoutId)

  return Response.json(workout)
}

export async function PATCH(
  request: Request,
  context: RouteContext
) {
  // ✅ CORRECT - Await params
  const { workoutId } = await context.params
  const body = await request.json()

  const updated = await updateWorkout(workoutId, body)

  return Response.json(updated)
}
```

---

## Summary Checklist

Before implementing any Server Component with dynamic routes:

- [ ] Have I defined `params` as `Promise<{ ... }>` in my props interface?
- [ ] Have I defined `searchParams` as `Promise<{ ... }>` if using search params?
- [ ] Am I awaiting `params` before accessing any properties?
- [ ] Am I awaiting `searchParams` before accessing any properties?
- [ ] Have I awaited params in `generateMetadata` if present?
- [ ] Have I awaited params in layouts if present?
- [ ] Have I awaited params in route handlers if present?

**If you cannot check ALL boxes, your implementation violates Next.js 15 standards and will cause runtime errors.**

---

## Why This Changed in Next.js 15

Next.js 15 made `params` and `searchParams` asynchronous to:

1. **Enable streaming**: Params can be streamed as they become available
2. **Improve performance**: Pages can start rendering before all params are resolved
3. **Better error handling**: Async params allow better error boundaries
4. **Future compatibility**: Prepares for future Next.js optimizations

This is a **breaking change** from Next.js 14 where params were synchronous objects.

---

## Quick Reference

### Template for Dynamic Route Pages

```typescript
// app/[category]/[id]/page.tsx
interface PageProps {
  params: Promise<{
    category: string
    id: string
  }>
  searchParams: Promise<{
    [key: string]: string | string[] | undefined
  }>
}

export default async function Page({ params, searchParams }: PageProps) {
  // Always await first
  const { category, id } = await params
  const search = await searchParams

  // Then use the values
  // ...

  return <div>{/* ... */}</div>
}
```

---

**These standards are strict and mandatory. Any code that does not await params/searchParams will fail in Next.js 15 and will be rejected.**

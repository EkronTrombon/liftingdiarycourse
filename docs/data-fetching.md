# Data Fetching Guidelines

## ⚠️ CRITICAL: Server Components Only

**ALL data fetching in this application MUST be done via Server Components.**

### Allowed Data Fetching Method
- ✅ **Server Components** - The ONLY approved method for fetching data

### Prohibited Data Fetching Methods
- ❌ **Route Handlers** - Do NOT fetch data via API routes
- ❌ **Client Components** - Do NOT fetch data client-side
- ❌ **Server Actions** (for queries) - Only use for mutations, not data fetching
- ❌ **Any other method** - Server Components are the exclusive data fetching pattern

## Database Query Requirements

### Data Directory Helper Functions

**ALL database queries MUST be performed through helper functions in the `/data` directory.**

```typescript
// Example: /data/get-user-workouts.ts
import { db } from '@/db';
import { workouts } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function getUserWorkouts(userId: string) {
  return await db.query.workouts.findMany({
    where: eq(workouts.userId, userId),
    orderBy: (workouts, { desc }) => [desc(workouts.createdAt)]
  });
}
```

### Drizzle ORM Only

**You MUST use Drizzle ORM for all database queries. DO NOT USE RAW SQL.**

❌ **NEVER do this:**
```typescript
// WRONG - Raw SQL is prohibited
const result = await db.execute(sql`SELECT * FROM workouts WHERE user_id = ${userId}`);
```

✅ **ALWAYS do this:**
```typescript
// CORRECT - Use Drizzle ORM query builder
const result = await db.query.workouts.findMany({
  where: eq(workouts.userId, userId)
});
```

## 🔒 Data Isolation and Security

### Critical Security Rule

**A logged-in user can ONLY access their own data. They MUST NOT be able to access any other user's data.**

Every data fetching function MUST:
1. Accept a `userId` parameter
2. Filter queries by that `userId`
3. NEVER return data belonging to other users

### Example Pattern

```typescript
// /data/get-workout.ts
import { db } from '@/db';
import { workouts } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export async function getWorkout(workoutId: string, userId: string) {
  // CRITICAL: Always filter by userId to ensure data isolation
  const workout = await db.query.workouts.findFirst({
    where: and(
      eq(workouts.id, workoutId),
      eq(workouts.userId, userId) // ← REQUIRED for security
    )
  });

  return workout;
}
```

### Server Component Usage

```typescript
// app/dashboard/workouts/page.tsx
import { auth } from '@/lib/auth';
import { getUserWorkouts } from '@/data/get-user-workouts';
import { redirect } from 'next/navigation';

export default async function WorkoutsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect('/login');
  }

  // Fetch data directly in the Server Component
  const workouts = await getUserWorkouts(session.user.id);

  return (
    <div>
      {workouts.map(workout => (
        <div key={workout.id}>{workout.name}</div>
      ))}
    </div>
  );
}
```

## Data Fetching Anti-Patterns

### ❌ DO NOT Create API Routes for Data Fetching

```typescript
// app/api/workouts/route.ts - WRONG APPROACH
export async function GET() {
  const workouts = await db.query.workouts.findMany();
  return Response.json(workouts);
}
```

This pattern is prohibited. Fetch data directly in Server Components instead.

### ❌ DO NOT Fetch in Client Components

```typescript
'use client';
// WRONG - Client-side data fetching is prohibited
export function WorkoutList() {
  const [workouts, setWorkouts] = useState([]);

  useEffect(() => {
    fetch('/api/workouts')
      .then(res => res.json())
      .then(setWorkouts);
  }, []);

  return <div>{/* ... */}</div>;
}
```

## Summary Checklist

Before implementing any data fetching:
- [ ] Am I using a Server Component?
- [ ] Have I created a helper function in the `/data` directory?
- [ ] Am I using Drizzle ORM (not raw SQL)?
- [ ] Am I filtering by `userId` to ensure data isolation?
- [ ] Am I NOT using route handlers for queries?
- [ ] Am I NOT fetching data in client components?

**If you cannot check ALL boxes, your implementation violates project standards and must be refactored.**

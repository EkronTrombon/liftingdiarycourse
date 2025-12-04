# Authentication Coding Standards

This document outlines the strict authentication coding standards for the Lifting Diary Course project. **All developers MUST adhere to these guidelines without exception.**

---

## Authentication Provider

### Clerk - The ONLY Authentication Solution

**CRITICAL RULE**: This project uses **Clerk EXCLUSIVELY** for all authentication and user management.

#### Requirements

- ✅ **DO**: Use Clerk for ALL authentication needs
- ✅ **DO**: Use Clerk's built-in components and hooks
- ✅ **DO**: Follow Clerk's Next.js App Router patterns
- ❌ **DO NOT**: Use any other authentication libraries (NextAuth, Auth0, Supabase Auth, etc.)
- ❌ **DO NOT**: Build custom authentication from scratch
- ❌ **DO NOT**: Store passwords or authentication tokens manually

---

## Installation & Setup

### Initial Setup

```bash
npm install @clerk/nextjs
```

### Environment Variables

Create a `.env.local` file with your Clerk API keys:

```bash
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Optional: Customize sign-in/sign-up URLs
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

### Root Layout Configuration

Wrap your application with `ClerkProvider` in `app/layout.tsx`:

```tsx
// ✅ CORRECT - Root layout with ClerkProvider
import { ClerkProvider } from '@clerk/nextjs'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body>{children}</body>
      </html>
    </ClerkProvider>
  )
}
```

```tsx
// ❌ INCORRECT - Missing ClerkProvider
export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
```

---

## Middleware Configuration

### Protecting Routes

Create `middleware.ts` in the root directory to protect routes:

```tsx
// ✅ CORRECT - Clerk middleware configuration
import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'

const isPublicRoute = createRouteMatcher([
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/',
])

export default clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect()
  }
})

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
}
```

---

## Client Components

### Using Clerk Hooks

Clerk provides React hooks for client components:

#### useUser Hook

```tsx
// ✅ CORRECT - Using useUser in client component
'use client'

import { useUser } from '@clerk/nextjs'
import { Card, CardContent } from '@/components/ui/card'

export function UserProfile() {
  const { isLoaded, isSignedIn, user } = useUser()

  if (!isLoaded) {
    return <div>Loading...</div>
  }

  if (!isSignedIn) {
    return <div>Not signed in</div>
  }

  return (
    <Card>
      <CardContent>
        <p>Welcome, {user.firstName}!</p>
        <p>Email: {user.primaryEmailAddress?.emailAddress}</p>
      </CardContent>
    </Card>
  )
}
```

#### useAuth Hook

```tsx
// ✅ CORRECT - Using useAuth for authentication state
'use client'

import { useAuth } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'

export function AuthButton() {
  const { isSignedIn, signOut } = useAuth()

  if (!isSignedIn) {
    return <Button>Sign In</Button>
  }

  return <Button onClick={() => signOut()}>Sign Out</Button>
}
```

#### Common Client Hooks

- `useUser()` - Access current user data
- `useAuth()` - Access authentication state and methods
- `useSignIn()` - Access sign-in functionality
- `useSignUp()` - Access sign-up functionality
- `useClerk()` - Access Clerk instance for advanced operations

---

## Server Components & Server Actions

### Server-Side Authentication

For Server Components and Server Actions, use Clerk's server-side functions:

#### currentUser()

```tsx
// ✅ CORRECT - Server Component with authentication
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/sign-in')
  }

  return (
    <div>
      <h1>Welcome, {user.firstName}!</h1>
      <p>User ID: {user.id}</p>
    </div>
  )
}
```

#### auth()

```tsx
// ✅ CORRECT - Using auth() in Server Action
import { auth } from '@clerk/nextjs/server'
import { db } from '@/db'

export async function createWorkout(formData: FormData) {
  'use server'

  const { userId } = await auth()

  if (!userId) {
    throw new Error('Unauthorized')
  }

  // Create workout for authenticated user
  await db.workouts.create({
    userId,
    name: formData.get('name') as string,
  })
}
```

```tsx
// ❌ INCORRECT - Not checking authentication
export async function createWorkout(formData: FormData) {
  'use server'

  // Missing authentication check!
  await db.workouts.create({
    name: formData.get('name') as string,
  })
}
```

---

## Clerk UI Components

### Pre-Built Authentication Components

Clerk provides ready-to-use UI components:

#### SignIn Component

```tsx
// ✅ CORRECT - Sign-in page using Clerk component
import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <SignIn />
    </div>
  )
}
```

#### SignUp Component

```tsx
// ✅ CORRECT - Sign-up page using Clerk component
import { SignUp } from '@clerk/nextjs'

export default function SignUpPage() {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <SignUp />
    </div>
  )
}
```

#### UserButton Component

```tsx
// ✅ CORRECT - User menu button
'use client'

import { UserButton } from '@clerk/nextjs'

export function Header() {
  return (
    <header>
      <nav>
        <UserButton afterSignOutUrl="/" />
      </nav>
    </header>
  )
}
```

#### Available Clerk Components

- `<SignIn />` - Complete sign-in flow
- `<SignUp />` - Complete sign-up flow
- `<UserButton />` - User profile menu button
- `<UserProfile />` - Full user profile management
- `<OrganizationSwitcher />` - Organization switching (if using orgs)

---

## Route Protection Patterns

### Public vs Protected Routes

#### Public Route (Landing Page)

```tsx
// ✅ CORRECT - Public route, no auth required
export default function HomePage() {
  return (
    <div>
      <h1>Welcome to Lifting Diary</h1>
      <p>Sign up to start tracking your workouts!</p>
    </div>
  )
}
```

#### Protected Route (Dashboard)

```tsx
// ✅ CORRECT - Protected route with auth check
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

export default async function DashboardPage() {
  const user = await currentUser()

  if (!user) {
    redirect('/sign-in')
  }

  return (
    <div>
      <h1>Dashboard</h1>
      <p>Welcome back, {user.firstName}!</p>
    </div>
  )
}
```

---

## Database Integration

### Storing User References

**CRITICAL**: Always use Clerk's `userId` to reference users in your database.

```tsx
// ✅ CORRECT - Using Clerk userId in database schema
import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const workouts = pgTable('workouts', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull(), // Clerk user ID
  name: text('name').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})
```

```tsx
// ✅ CORRECT - Creating records with userId
import { auth } from '@clerk/nextjs/server'
import { db } from '@/db'
import { workouts } from '@/db/schema'

export async function createWorkout(name: string) {
  'use server'

  const { userId } = await auth()

  if (!userId) {
    throw new Error('Unauthorized')
  }

  await db.insert(workouts).values({
    userId,
    name,
  })
}
```

```tsx
// ❌ INCORRECT - Storing password or custom auth
export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  email: text('email').notNull(),
  password: text('password').notNull(), // ❌ NEVER DO THIS
})
```

---

## API Routes

### Protecting API Routes

```tsx
// ✅ CORRECT - Protected API route
import { auth } from '@clerk/nextjs/server'
import { NextResponse } from 'next/server'

export async function GET() {
  const { userId } = await auth()

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Handle authenticated request
  return NextResponse.json({ userId })
}
```

```tsx
// ❌ INCORRECT - Unprotected API route
export async function GET() {
  // Missing authentication check!
  return NextResponse.json({ data: 'sensitive information' })
}
```

---

## User Metadata

### Accessing User Information

Clerk provides comprehensive user data:

```tsx
// ✅ CORRECT - Accessing user properties
import { currentUser } from '@clerk/nextjs/server'

export default async function ProfilePage() {
  const user = await currentUser()

  if (!user) return null

  return (
    <div>
      <p>ID: {user.id}</p>
      <p>Name: {user.firstName} {user.lastName}</p>
      <p>Email: {user.primaryEmailAddress?.emailAddress}</p>
      <p>Username: {user.username}</p>
      <img src={user.imageUrl} alt="Profile" />
    </div>
  )
}
```

### Available User Properties

- `user.id` - Unique user identifier (use this in your database)
- `user.firstName` / `user.lastName` - User's name
- `user.emailAddresses` - Array of email addresses
- `user.primaryEmailAddress` - Primary email
- `user.username` - Username (if enabled)
- `user.imageUrl` - Profile image URL
- `user.createdAt` - Account creation date

---

## Security Best Practices

### Authentication Checklist

1. ✅ **ALWAYS** wrap app with `ClerkProvider`
2. ✅ **ALWAYS** configure middleware for route protection
3. ✅ **ALWAYS** check authentication in Server Actions
4. ✅ **ALWAYS** check authentication in API routes
5. ✅ **ALWAYS** validate user ownership of resources
6. ❌ **NEVER** store passwords or authentication tokens
7. ❌ **NEVER** trust client-side authentication alone
8. ❌ **NEVER** expose sensitive data without auth checks

### Resource Ownership Validation

```tsx
// ✅ CORRECT - Validating resource ownership
import { auth } from '@clerk/nextjs/server'
import { db } from '@/db'
import { workouts } from '@/db/schema'
import { eq, and } from 'drizzle-orm'

export async function deleteWorkout(workoutId: string) {
  'use server'

  const { userId } = await auth()

  if (!userId) {
    throw new Error('Unauthorized')
  }

  // Verify the workout belongs to the user
  const workout = await db.query.workouts.findFirst({
    where: and(
      eq(workouts.id, workoutId),
      eq(workouts.userId, userId)
    )
  })

  if (!workout) {
    throw new Error('Workout not found or unauthorized')
  }

  await db.delete(workouts).where(eq(workouts.id, workoutId))
}
```

```tsx
// ❌ INCORRECT - Not validating ownership
export async function deleteWorkout(workoutId: string) {
  'use server'

  // Only checking if user is logged in, not if they own the resource!
  const { userId } = await auth()
  if (!userId) throw new Error('Unauthorized')

  await db.delete(workouts).where(eq(workouts.id, workoutId))
}
```

---

## Testing & Development

### Development Environment

During development, Clerk provides test accounts and a development dashboard at [dashboard.clerk.com](https://dashboard.clerk.com).

### Clerk Dashboard Usage

- Create test users
- Configure authentication methods (email, Google, etc.)
- Customize authentication UI
- View user analytics
- Configure webhooks
- Set up organizations (if needed)

---

## Common Patterns

### Loading States

```tsx
// ✅ CORRECT - Handling loading state
'use client'

import { useUser } from '@clerk/nextjs'

export function UserGreeting() {
  const { isLoaded, isSignedIn, user } = useUser()

  if (!isLoaded) {
    return <div>Loading...</div>
  }

  if (!isSignedIn) {
    return <div>Please sign in</div>
  }

  return <div>Hello, {user.firstName}!</div>
}
```

### Conditional Rendering

```tsx
// ✅ CORRECT - Conditional rendering based on auth state
'use client'

import { useAuth } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'

export function Navigation() {
  const { isSignedIn } = useAuth()

  return (
    <nav>
      {isSignedIn ? (
        <a href="/dashboard">
          <Button>Dashboard</Button>
        </a>
      ) : (
        <a href="/sign-in">
          <Button>Sign In</Button>
        </a>
      )}
    </nav>
  )
}
```

---

## Summary

### Non-Negotiable Rules

1. **Clerk ONLY** - No other authentication solutions
2. **Always protect Server Actions** - Check authentication in every action
3. **Always protect API routes** - Validate userId in every API handler
4. **Validate resource ownership** - Users should only access their own data
5. **Never store passwords** - Let Clerk handle all authentication

### Before Writing Any Auth Code

Ask yourself:
1. Is this a Server Component or Client Component?
2. Do I need authentication? (Use `currentUser()` or `auth()` on server, `useUser()` or `useAuth()` on client)
3. Am I protecting this route/action/API endpoint?
4. Am I validating resource ownership?

### Quick Reference

**Client Components:**
```tsx
'use client'
import { useUser, useAuth } from '@clerk/nextjs'
```

**Server Components:**
```tsx
import { currentUser, auth } from '@clerk/nextjs/server'
```

**Middleware:**
```tsx
import { clerkMiddleware } from '@clerk/nextjs/server'
```

### Documentation

- Clerk Documentation: [clerk.com/docs](https://clerk.com/docs)
- Clerk Next.js Quickstart: [clerk.com/docs/quickstarts/nextjs](https://clerk.com/docs/quickstarts/nextjs)
- Clerk Dashboard: [dashboard.clerk.com](https://dashboard.clerk.com)

---

**These standards are strict and mandatory. Any PR that violates these guidelines will be rejected.**

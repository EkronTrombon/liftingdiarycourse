# Routing Documentation

This document outlines the routing conventions and standards for the liftingdiarycourse application.

## Overview

All application routes are organized under the `/dashboard` path. The dashboard and all sub-routes are protected and require user authentication.

## Route Structure

### Protected Routes

All routes under `/dashboard` are protected routes that require authentication:

```
/dashboard              - Main dashboard page (protected)
/dashboard/*            - All sub-pages (protected)
```

### Public Routes

Routes outside of `/dashboard` are public and accessible without authentication:

```
/                       - Homepage (public)
/handler/sign-in        - Sign in page (public)
/handler/sign-up        - Sign up page (public)
/handler/*              - Other auth-related pages (public)
```

## Route Protection

### Middleware Implementation

Route protection is implemented using Next.js middleware. The middleware file is located at `middleware.ts` in the project root.

**Key Requirements:**

1. **Check User Authentication**: Middleware must verify if a user is authenticated
2. **Protected Path Matching**: Apply protection to all `/dashboard` routes and sub-routes
3. **Redirect Unauthorized Users**: Redirect unauthenticated users to the sign-in page
4. **Allow Authenticated Access**: Allow authenticated users to access protected routes

**Example Middleware Pattern:**

```typescript
// middleware.ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { stackServerApp } from '@/stack'

export async function middleware(request: NextRequest) {
  // Check if the request is for a protected route
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    const user = await stackServerApp.getUser()

    // Redirect to sign-in if not authenticated
    if (!user) {
      const signInUrl = new URL('/handler/sign-in', request.url)
      signInUrl.searchParams.set('redirect', request.nextUrl.pathname)
      return NextResponse.redirect(signInUrl)
    }
  }

  return NextResponse.next()
}

// Configure which routes the middleware applies to
export const config = {
  matcher: [
    '/dashboard/:path*',
  ]
}
```

### Best Practices

1. **Preserve Redirect URL**: Store the original requested URL as a query parameter to redirect users back after sign-in
2. **Efficient Matching**: Use the `matcher` config to optimize middleware execution
3. **Consistent Behavior**: Ensure all `/dashboard` routes follow the same protection pattern
4. **Error Handling**: Handle authentication errors gracefully

## Creating New Protected Routes

When creating new routes under `/dashboard`:

1. **Create Route Files**: Place files in `app/dashboard/[route-name]/page.tsx`
2. **No Additional Auth Checks Needed**: Middleware handles authentication automatically
3. **Focus on Functionality**: Implement route functionality assuming user is authenticated
4. **Access User Data**: Use Stack Auth methods to access user information within the route

**Example Protected Route:**

```typescript
// app/dashboard/workouts/page.tsx
import { stackServerApp } from '@/stack'

export default async function WorkoutsPage() {
  // User is guaranteed to be authenticated by middleware
  const user = await stackServerApp.getUser()

  return (
    <div>
      <h1>Welcome, {user?.displayName}</h1>
      {/* Page content */}
    </div>
  )
}
```

## Navigation Between Routes

### Client-Side Navigation

Use Next.js `Link` component or `useRouter` for navigation:

```typescript
import Link from 'next/link'

// Using Link component
<Link href="/dashboard/workouts">Workouts</Link>

// Using useRouter
import { useRouter } from 'next/navigation'

function MyComponent() {
  const router = useRouter()

  const navigate = () => {
    router.push('/dashboard/profile')
  }
}
```

### Programmatic Navigation

When redirecting after successful operations:

```typescript
'use client'
import { useRouter } from 'next/navigation'

function MyForm() {
  const router = useRouter()

  async function handleSubmit() {
    const result = await myServerAction(data)
    if (result.success) {
      router.push('/dashboard/success')
    }
  }
}
```

## Route Organization

### File Structure

```
app/
├── page.tsx                          # Public homepage
├── layout.tsx                        # Root layout
├── dashboard/                        # Protected section
│   ├── page.tsx                     # Dashboard home
│   ├── layout.tsx                   # Dashboard layout (optional)
│   ├── workouts/
│   │   └── page.tsx                 # Workouts page
│   ├── profile/
│   │   └── page.tsx                 # Profile page
│   └── [other-routes]/
│       └── page.tsx
└── handler/
    └── [...stack]/
        └── page.tsx                 # Auth handler routes
```

### Layout Considerations

- **Root Layout** (`app/layout.tsx`): Contains StackProvider and global configuration
- **Dashboard Layout** (`app/dashboard/layout.tsx`): Optional shared layout for dashboard pages
- **Nested Layouts**: Can be used for sub-sections within dashboard

## Common Patterns

### Redirecting After Sign-In

```typescript
// In sign-in page or component
const router = useRouter()
const searchParams = useSearchParams()

async function handleSignIn() {
  // After successful sign-in
  const redirect = searchParams.get('redirect') || '/dashboard'
  router.push(redirect)
}
```

### Checking Authentication in Components

For client components within protected routes:

```typescript
'use client'
import { useUser } from '@stackframe/stack'

export function MyComponent() {
  // User is guaranteed to exist due to middleware protection
  const user = useUser()

  return <div>Hello, {user?.displayName}</div>
}
```

For server components:

```typescript
import { stackServerApp } from '@/stack'

export default async function MyServerComponent() {
  // User is guaranteed to exist due to middleware protection
  const user = await stackServerApp.getUser()

  return <div>Hello, {user?.displayName}</div>
}
```

## Security Notes

1. **Never Expose Sensitive Routes**: All routes containing user data must be under `/dashboard`
2. **Middleware is First Line of Defense**: Middleware provides the primary authentication check
3. **Defense in Depth**: Consider additional checks for sensitive operations within routes
4. **Session Management**: Handled automatically by Stack Auth
5. **CSRF Protection**: Use server actions with proper validation

## Testing Protected Routes

When testing:

1. **Verify Redirect**: Ensure unauthenticated requests to `/dashboard` redirect to sign-in
2. **Check Access**: Verify authenticated users can access protected routes
3. **Test Sub-routes**: Ensure all nested routes under `/dashboard` are protected
4. **Validate Redirect Preservation**: Check that original URL is preserved after sign-in

## Common Issues and Solutions

### Issue: Infinite Redirect Loop
**Solution**: Ensure sign-in page (`/handler/sign-in`) is not in the protected matcher

### Issue: User Can Access Protected Route Without Login
**Solution**: Verify middleware matcher includes the route pattern

### Issue: Redirect After Sign-In Doesn't Work
**Solution**: Check that redirect query parameter is properly set and read

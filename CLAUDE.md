# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 16.0.4 application named "liftingdiarycourse" using the App Router architecture with TypeScript, React 19, and Tailwind CSS v4.

## ⚠️ CRITICAL: Documentation-First Development

**ALWAYS refer to the relevant documentation files in the `/docs` directory BEFORE generating any code.**

When working on any feature or implementing any functionality:
1. Check the `/docs` directory for relevant documentation files
2. Read and understand the documented patterns, best practices, and examples
3. Follow the established conventions and approaches outlined in the docs
4. Only generate code after consulting the appropriate documentation

This ensures consistency, follows project standards, and leverages established patterns.

## Documentation Files

The `/docs` directory contains detailed documentation for specific features and patterns:

- **`docs/server-components.md`** - Server component coding standards, Next.js 15 async params, and component patterns
- **`docs/routing.md`** - Routing conventions, dashboard structure, and navigation standards
- **`docs/auth.md`** - Authentication implementation patterns, user management, and security practices
- **`docs/data-fetching.md`** - Server-side data fetching patterns, caching strategies, and API integration
- **`docs/data-mutations.md`** - Data mutation patterns, form handling, server actions, and state management
- **`docs/ui.md`** - UI component guidelines, styling conventions, and design patterns

Always consult the relevant documentation file before implementing features in these areas.

## ⚠️ CRITICAL RULES

### Navigation and Redirects

**NEVER use `redirect()` from `next/navigation` in server actions.**

- ✅ **DO**: Return success/error responses from server actions
- ✅ **DO**: Handle navigation client-side using `router.push()` or `router.replace()`
- ❌ **DO NOT**: Use `redirect()` in server actions
- ❌ **DO NOT**: Use `redirect()` in try-catch blocks

**Reason**: Next.js `redirect()` throws a special error (`NEXT_REDIRECT`) that causes issues when caught in try-catch blocks and complicates error handling in server actions.

**Correct Pattern**:
```typescript
// ✅ Server Action - Return success
export async function myAction(input: Input) {
  // ... validation and mutation
  return { success: true, data: result }
}

// ✅ Client Component - Handle navigation
async function handleSubmit() {
  const result = await myAction(data)
  if (result.success) {
    router.push('/success-page')
  }
}
```

## Development Commands

- `npm run dev` - Start development server at http://localhost:3000
- `npm run build` - Build production application
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## Technology Stack

- **Framework**: Next.js 16.0.4 with App Router
- **React**: Version 19.2.0
- **TypeScript**: Version 5 with strict mode enabled
- **Styling**: Tailwind CSS v4 with PostCSS
- **Fonts**: Geist Sans and Geist Mono (via next/font/google)

## Project Structure

- `app/` - Next.js App Router directory
  - `layout.tsx` - Root layout with font configuration
  - `page.tsx` - Homepage component
  - `globals.css` - Global styles with Tailwind and CSS custom properties
- `public/` - Static assets
- Path alias `@/*` maps to project root

## Configuration Files

- `next.config.ts` - Next.js configuration (TypeScript)
- `tsconfig.json` - TypeScript configuration with strict mode, ES2017 target
- `eslint.config.mjs` - ESLint configuration using Next.js presets (core-web-vitals and TypeScript)
- `postcss.config.mjs` - PostCSS configuration for Tailwind CSS v4
- `package.json` - Dependencies and scripts

## Styling

The project uses Tailwind CSS v4 with custom CSS variables for theming:
- Custom properties defined in `globals.css` for `--background` and `--foreground`
- Dark mode support via `prefers-color-scheme` media query
- Tailwind theme configured inline in `globals.css` using `@theme` directive
- Font family variables for Geist Sans and Geist Mono

## TypeScript Configuration

- Strict mode enabled
- Path alias: `@/*` points to root directory
- JSX mode: `react-jsx`
- Module resolution: `bundler`
- Includes Next.js TypeScript plugin

# UI Coding Standards

This document outlines the strict UI coding standards for the Lifting Diary Course project. **All developers MUST adhere to these guidelines without exception.**

---

## Component Library

### shadcn/ui - The ONLY Component Source

**CRITICAL RULE**: This project uses **shadcn/ui components EXCLUSIVELY** for all user interface elements.

#### Requirements

- ✅ **DO**: Use shadcn/ui components for ALL UI elements
- ✅ **DO**: Install new shadcn/ui components as needed via `npx shadcn@latest add <component-name>`
- ❌ **DO NOT**: Create custom UI components
- ❌ **DO NOT**: Use any other component libraries (Material-UI, Chakra UI, Ant Design, etc.)
- ❌ **DO NOT**: Build UI elements from scratch

#### Component Installation

When a new UI element is needed:

```bash
npx shadcn@latest add <component-name>
```

Available shadcn/ui components include (but are not limited to):
- `button`, `card`, `input`, `label`, `select`, `checkbox`, `radio-group`
- `dialog`, `dropdown-menu`, `popover`, `sheet`, `toast`
- `table`, `form`, `calendar`, `date-picker`
- `tabs`, `accordion`, `alert`, `badge`, `avatar`
- And many more at [ui.shadcn.com](https://ui.shadcn.com)

#### Component Usage

```tsx
// ✅ CORRECT - Using shadcn/ui components
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

export function MyFeature() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Title</CardTitle>
      </CardHeader>
      <CardContent>
        <Button>Click me</Button>
      </CardContent>
    </Card>
  )
}
```

```tsx
// ❌ INCORRECT - Creating custom UI components
export function CustomButton({ children }: { children: React.ReactNode }) {
  return (
    <button className="custom-button">{children}</button>
  )
}
```

---

## Date Formatting

### date-fns - The Date Formatting Library

All date formatting in this project **MUST** be done using the `date-fns` library.

#### Installation

```bash
npm install date-fns
```

#### Standard Date Format

**Required format**: `1st Sep 2025`, `2nd Aug 2025`, `3rd Jan 2026`, `4th Jun 2024`

**Format breakdown**:
- Day with ordinal suffix (1st, 2nd, 3rd, 4th, etc.)
- Abbreviated month name (Jan, Feb, Mar, etc.)
- Full 4-digit year

#### Implementation

```tsx
import { format } from "date-fns"

// ✅ CORRECT - Standard date format
const formattedDate = format(new Date(), "do MMM yyyy")
// Output: "1st Sep 2025"

// Examples:
format(new Date("2025-09-01"), "do MMM yyyy") // "1st Sep 2025"
format(new Date("2025-08-02"), "do MMM yyyy") // "2nd Aug 2025"
format(new Date("2026-01-03"), "do MMM yyyy") // "3rd Jan 2026"
format(new Date("2024-06-04"), "do MMM yyyy") // "4th Jun 2024"
```

#### Format Token Reference

- `do` - Day of month with ordinal suffix (1st, 2nd, 3rd, etc.)
- `MMM` - Abbreviated month name (Jan, Feb, Mar, etc.)
- `yyyy` - Full 4-digit year

#### Usage in Components

```tsx
import { format } from "date-fns"
import { Card, CardContent } from "@/components/ui/card"

export function WorkoutCard({ date }: { date: Date }) {
  return (
    <Card>
      <CardContent>
        <p>Workout Date: {format(date, "do MMM yyyy")}</p>
      </CardContent>
    </Card>
  )
}
```

#### Other Date Operations

While the display format is standardized, you may use other date-fns functions for calculations:

```tsx
import { format, addDays, subDays, differenceInDays, isAfter, isBefore } from "date-fns"

// Date calculations are allowed
const nextWeek = addDays(new Date(), 7)
const lastWeek = subDays(new Date(), 7)
const daysDiff = differenceInDays(new Date(), lastWeek)

// But ALWAYS format for display using the standard format
const displayDate = format(nextWeek, "do MMM yyyy")
```

---

## Summary

### Non-Negotiable Rules

1. **shadcn/ui components ONLY** - No exceptions, no custom components
2. **date-fns for all date formatting** - Always use `format(date, "do MMM yyyy")`
3. **Consistency is mandatory** - These standards apply to 100% of the codebase

### Before Writing Any UI Code

Ask yourself:
1. Is there a shadcn/ui component for this? (Answer: Almost certainly yes)
2. Am I formatting dates correctly? (Use `format(date, "do MMM yyyy")`)

### Questions?

- shadcn/ui documentation: [ui.shadcn.com](https://ui.shadcn.com)
- date-fns documentation: [date-fns.org](https://date-fns.org)

---

**These standards are strict and mandatory. Any PR that violates these guidelines will be rejected.**

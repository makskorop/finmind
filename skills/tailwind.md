---
name: tailwind
description: Tailwind CSS conventions — class organization, design tokens, CVA variants, responsive patterns, and anti-patterns to avoid.
globs: apps/web/**/*.tsx,apps/web/**/*.ts,apps/web/**/*.css
alwaysApply: false
---

# Tailwind CSS Conventions

## Core Rules

1. **Never write arbitrary CSS** for things Tailwind covers — use utility classes.
2. **Variants via CVA** — never build variant logic with inline ternaries or string concatenation.
3. **Merge with `cn()`** — always merge consumer `className` props so overrides work cleanly.
4. **No `@apply` in components** — `@apply` defeats tree-shaking and hides intent; use it only in `globals.css` for base element resets.
5. **Design tokens in CSS variables** — all colors, radii, and shadows come from CSS custom properties, not hard-coded Tailwind color names.

---

## `cn()` Utility — Required for Every Component

```ts
// lib/cn.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
```

`twMerge` resolves Tailwind class conflicts (e.g. `p-4` + `p-2` → `p-2`). `clsx` handles conditionals and arrays cleanly. Always use both together.

```tsx
// ✅ Consumer className wins, conflicts resolved correctly
<div className={cn('p-4 text-sm', isActive && 'text-primary', className)} />

// ❌ String concatenation — conflicts not resolved, hard to read
<div className={`p-4 text-sm ${isActive ? 'text-primary' : ''} ${className}`} />
```

---

## Class Organization Order

Group classes in this order so they're predictable and scannable:

```
1. Layout          — display, position, z-index, float
2. Box model       — w, h, min/max-w/h, p, m, border, rounded, overflow
3. Flexbox / Grid  — flex, grid, gap, justify, items, col-span
4. Typography      — font, text, leading, tracking, truncate
5. Visual          — bg, text-color, shadow, ring, opacity
6. Interactive     — cursor, pointer-events, select
7. Transitions     — transition, duration, ease, animate
8. Responsive      — sm:, md:, lg:, xl: prefixes last
9. State           — hover:, focus:, active:, disabled:, data-[]:
```

```tsx
// ✅ Ordered
<button className="
  inline-flex items-center
  h-10 px-4 rounded-md
  gap-2
  text-sm font-medium
  bg-primary text-primary-foreground shadow-sm
  transition-colors duration-150
  hover:bg-primary/90
  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring
  disabled:pointer-events-none disabled:opacity-50
" />
```

This is aspirational order, not a hard lint rule. The key is consistency within a file.

---

## Variants with CVA

Use `class-variance-authority` for any component that has more than one visual state.

```ts
import { cva, type VariantProps } from 'class-variance-authority';

const alertVariants = cva(
  // Base — always applied
  'relative w-full rounded-lg border p-4 text-sm',
  {
    variants: {
      variant: {
        default:     'bg-background text-foreground border-border',
        info:        'bg-blue-50 text-blue-900 border-blue-200',
        success:     'bg-green-50 text-green-900 border-green-200',
        warning:     'bg-yellow-50 text-yellow-900 border-yellow-200',
        destructive: 'bg-destructive/10 text-destructive border-destructive/30',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

interface AlertProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof alertVariants> {}

export function Alert({ className, variant, ...props }: AlertProps) {
  return <div className={cn(alertVariants({ variant }), className)} {...props} />;
}
```

```tsx
// ❌ Inline ternaries — doesn't scale, hard to read
<div className={`rounded-lg p-4 ${variant === 'destructive' ? 'bg-red-50 text-red-900' : variant === 'success' ? 'bg-green-50' : 'bg-white'}`} />
```

---

## Design Tokens — CSS Variables, Not Raw Color Names

Define semantic tokens in `globals.css` and use them in Tailwind config. Never hard-code `bg-zinc-900` in a component — use `bg-background` so theming works.

```css
/* globals.css */
@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222 47% 11%;
    --primary: 221 83% 53%;
    --primary-foreground: 0 0% 100%;
    --muted: 210 40% 96%;
    --muted-foreground: 215 16% 47%;
    --border: 214 32% 91%;
    --ring: 221 83% 53%;
    --radius: 0.5rem;
    --destructive: 0 84% 60%;
    --destructive-foreground: 0 0% 100%;
  }

  .dark {
    --background: 222 47% 11%;
    --foreground: 210 40% 98%;
    --primary: 217 91% 60%;
    /* ... */
  }
}
```

```ts
// tailwind.config.ts
export default {
  theme: {
    extend: {
      colors: {
        background:        'hsl(var(--background) / <alpha-value>)',
        foreground:        'hsl(var(--foreground) / <alpha-value>)',
        primary:           'hsl(var(--primary) / <alpha-value>)',
        'primary-foreground': 'hsl(var(--primary-foreground) / <alpha-value>)',
        muted:             'hsl(var(--muted) / <alpha-value>)',
        'muted-foreground':'hsl(var(--muted-foreground) / <alpha-value>)',
        border:            'hsl(var(--border) / <alpha-value>)',
        ring:              'hsl(var(--ring) / <alpha-value>)',
        destructive:       'hsl(var(--destructive) / <alpha-value>)',
      },
      borderRadius: {
        sm:  'calc(var(--radius) - 4px)',
        md:  'var(--radius)',
        lg:  'calc(var(--radius) + 4px)',
      },
    },
  },
};
```

```tsx
// ✅ Uses semantic token — respects dark mode, theming
<div className="bg-background text-foreground border border-border rounded-md" />

// ❌ Hard-coded color — breaks dark mode, hard to retheme
<div className="bg-white text-zinc-900 border border-zinc-200 rounded-md" />
```

---

## Responsive Design

Mobile-first. Start with the smallest breakpoint, add larger ones as needed.

```tsx
// ✅ Mobile-first
<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" />

// ❌ Desktop-first — overrides are harder to reason about
<div className="grid grid-cols-3 gap-4 sm:grid-cols-2 grid-cols-1" />
```

Standard breakpoints (`sm:640px`, `md:768px`, `lg:1024px`, `xl:1280px`). Never invent custom breakpoints without adding them to `tailwind.config.ts`.

---

## State Variants — Radix `data-*` Attributes

Radix components expose state via `data-state`, `data-disabled`, `data-highlighted`. Style them directly in Tailwind.

```tsx
// ✅ Style Radix state in Tailwind — no JS needed
<AccordionTrigger className="
  data-[state=open]:text-primary
  data-[state=open]:rotate-180
" />

<SelectItem className="
  data-[highlighted]:bg-accent
  data-[highlighted]:text-accent-foreground
  data-[disabled]:pointer-events-none
  data-[disabled]:opacity-50
" />
```

---

## Animation

Use Tailwind's `animate-` classes for simple transitions. For complex enter/exit animations, use `tailwindcss-animate` (included with shadcn/ui setup).

```tsx
// ✅ Simple transition via Tailwind
<div className="transition-opacity duration-200 ease-in-out" />

// ✅ Enter/exit with tailwindcss-animate
<div className="
  data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95
  data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95
" />
```

---

## `globals.css` — What Belongs Here

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  /* CSS variable tokens (colors, radius, shadows) */
  :root { ... }
  .dark { ... }

  /* Element resets only — no component styling here */
  * { @apply border-border; }
  body { @apply bg-background text-foreground; }
  h1, h2, h3, h4 { @apply font-semibold tracking-tight; }
}

/* ❌ Do NOT put component styles here */
/* @layer components { .card { @apply ... } }  ← belongs in card.tsx */
```

---

## Anti-patterns

| Anti-pattern | Problem | Solution |
|---|---|---|
| `style={{ color: 'red' }}` | Bypasses design system | Use `text-destructive` or a token |
| Inline ternary class strings | Unreadable, no conflict resolution | CVA + `cn()` |
| `@apply` in component files | Hides utility intent, breaks tree-shaking | Utility classes inline |
| Hard-coded colors (`bg-zinc-900`) | Breaks dark mode and theming | Semantic tokens (`bg-background`) |
| Duplicate class strings across files | Drift when updating | Extract to a CVA variant |
| `!important` overrides (`!bg-red-500`) | Signals a design system hole | Fix the component API instead |

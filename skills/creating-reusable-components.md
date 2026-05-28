---
name: creating-reusable-components
description: Decision guide and implementation rules for creating reusable React components — when to extract, how to design the API, and what makes a component truly reusable.
globs: apps/frontend/**/*.tsx,apps/frontend/**/*.ts
alwaysApply: false
---

# Creating Reusable Components

## The Core Question — Should This Be Reusable?

Before building anything, decide which tier the component belongs to.

| Tier | Location | Reuse scope | Examples |
|---|---|---|---|
| **UI primitive** | `components/ui/[name]/` | Entire app, any feature | `Button`, `Input`, `Dialog`, `Badge` |
| **Feature component** | `features/[name]/components/` | That feature only | `UserAvatar`, `InvoiceStatusBadge` |
| **Page component** | `features/[name]/components/` | One route | `UserDetailPage`, `SettingsPage` |

**Start feature-local. Extract to `components/ui/` only when the same component is genuinely needed in a second, unrelated feature.** Premature extraction creates generic APIs nobody asked for and adds coupling before the shape is clear.

```
First use   → feature component
Second use  → still feature component, or a thin wrapper
Third use in a different feature → extract to components/ui/
```

---

## Anatomy of a Reusable Component

Every UI primitive must have these five things:

### 1. A props interface that extends the native element

Don't invent a closed prop list. Let the full HTML element API through via `...rest`.

```tsx
// ✅ — consumers can pass any <div> attribute: onClick, aria-*, data-*, id, …
interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outlined' | 'ghost';
}

// ❌ — closed interface; consumer has to ask you to add every missing prop
interface CardProps {
  variant?: 'default' | 'outlined' | 'ghost';
  onClick?: () => void;
  className?: string;
  children?: React.ReactNode;
}
```

For Radix-based components extend `React.ComponentPropsWithoutRef<typeof Primitive>`. See `radix-ui.md`.

### 2. `className` merged with `cn()` — always last

```tsx
export function Card({ className, variant = 'default', ...props }: CardProps) {
  return (
    <div
      className={cn(cardVariants({ variant }), className)}  // ✅ className wins over defaults
      {...props}
    />
  );
}
```

Never concatenate strings. `cn()` from `lib/cn.ts` handles conflict resolution via `tailwind-merge`. See `tailwind.md`.

### 3. `forwardRef` for any component that wraps a DOM element

```tsx
const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn('h-10 w-full rounded-md border px-3 text-sm', className)}
      {...props}
    />
  ),
);
Input.displayName = 'Input';
```

Rule of thumb: if it renders a single root DOM element (`<input>`, `<button>`, `<div>`, etc.) — use `forwardRef`. If it's a layout wrapper with complex children — `forwardRef` is optional but rarely harmful.

### 4. Variants via CVA — never inline ternaries

```tsx
// ✅
const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
  {
    variants: {
      variant: {
        default:     'bg-primary/10 text-primary',
        success:     'bg-green-100 text-green-800',
        warning:     'bg-yellow-100 text-yellow-800',
        destructive: 'bg-destructive/10 text-destructive',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

// ❌
const variantClass =
  variant === 'success' ? 'bg-green-100 text-green-800' :
  variant === 'warning' ? 'bg-yellow-100 text-yellow-800' : 'bg-primary/10';
```

See `tailwind.md` for the full CVA pattern.

### 5. Named export + `displayName`

```tsx
// ✅
export { Card };         // named export
Card.displayName = 'Card';   // React DevTools label
```

No default exports. See `react-file-structure.md`.

---

## Props API Design

### Favour composition over configuration

**Configuration** means the parent passes data and the component decides everything:

```tsx
// ❌ Configuration — no layout flexibility, hard to extend
<UserCard
  avatarUrl={user.avatarUrl}
  name={user.name}
  badge={<AdminBadge />}
  actions={[{ label: 'Edit', onClick: handleEdit }]}
/>
```

**Composition** means the parent supplies structure via children and slots:

```tsx
// ✅ Composition — consumers control layout, omit parts freely
<Card>
  <Card.Header>
    <UserAvatar src={user.avatarUrl} />
    <Card.Title>{user.name}</Card.Title>
    <AdminBadge />
  </Card.Header>
  <Card.Footer>
    <Button onClick={handleEdit}>Edit</Button>
  </Card.Footer>
</Card>
```

Use the compound pattern for this. See `compound-pattern.md`.

### `children` vs explicit props

| Prop type | Use when |
|---|---|
| `children: React.ReactNode` | Content that callers supply, can be any JSX |
| Explicit prop (`label: string`) | Simple scalar values where the type is well-known and narrow |
| Render prop (`renderHeader: () => ReactNode`) | Caller needs to inject JSX into a specific slot without compound pattern |

```tsx
// ✅ Simple content → children
<Button>Save changes</Button>

// ✅ Icon slot as ReactNode — any icon component fits
<Button icon={<PlusIcon />}>Add item</Button>

// ✅ Scalar prop — label is always a string
<FormField label="Email address" />

// ❌ Don't accept both children and a label prop doing the same thing
<Button label="Save changes">Save changes</Button>
```

### Controlled vs uncontrolled

Prefer **uncontrolled with an escape hatch** for UI state (open/closed, active tab). Let the consumer opt in to full control.

```tsx
interface DropdownProps {
  // Uncontrolled (internal state)
  defaultOpen?: boolean;

  // Controlled (consumer manages state)
  open?: boolean;
  onOpenChange?: (open: boolean) => void;

  children: React.ReactNode;
}

function Dropdown({ defaultOpen = false, open: controlledOpen, onOpenChange, children }: DropdownProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const isOpen       = isControlled ? controlledOpen : internalOpen;

  function handleOpenChange(next: boolean): void {
    if (!isControlled) setInternalOpen(next);
    onOpenChange?.(next);
  }

  return (
    <DropdownContext value={{ isOpen, onOpenChange: handleOpenChange }}>
      {children}
    </DropdownContext>
  );
}
```

When wrapping Radix primitives you get this for free — Radix handles the controlled/uncontrolled split.

### Don't accept handler props for things CSS handles

```tsx
// ❌ Unnecessary JS handler — CSS :hover covers this
<Card onHover={handleHover} />

// ✅ Let CSS do it
<Card className="hover:shadow-md" />
```

### Don't leak internal concerns into the API

```tsx
// ❌ queryKey is an internal React Query detail
<UserList queryKey={['users', filters]} />

// ✅ Pass domain data
<UserList filters={filters} />
```

---

## File Structure

```
components/ui/
└── card/
    ├── card.tsx          ← component + types + CVA variants
    └── card.test.tsx     ← behaviour tests
```

One folder per component family. No barrel `index.ts` inside component folders. See `no-barrel-files.md`.

Consumers import directly:

```ts
import { Card } from '@/components/ui/card/card';
```

---

## Complete Example — `Badge` Component

```tsx
// components/ui/badge/badge.tsx
import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

// ─── Variants ────────────────────────────────────────────────────────────────

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default:     'border-transparent bg-primary text-primary-foreground',
        secondary:   'border-transparent bg-secondary text-secondary-foreground',
        success:     'border-transparent bg-green-100 text-green-800',
        warning:     'border-transparent bg-yellow-100 text-yellow-800',
        destructive: 'border-transparent bg-destructive/10 text-destructive',
        outline:     'border-border text-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

// ─── Types ───────────────────────────────────────────────────────────────────

interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

// ─── Component ───────────────────────────────────────────────────────────────

const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  ),
);

Badge.displayName = 'Badge';

// ─── Exports ─────────────────────────────────────────────────────────────────

export { Badge, badgeVariants };
export type { BadgeProps };
```

```tsx
// Usage
<Badge variant="success">Active</Badge>
<Badge variant="destructive" className="ml-2">Overdue</Badge>

// As a link — asChild pattern via Slot (add asChild prop if needed)
<Badge variant="outline">v1.4.2</Badge>
```

---

## Complete Example — `EmptyState` Composition Component

A slightly more complex component that uses composition without needing a compound pattern.

```tsx
// components/ui/empty-state/empty-state.tsx
import * as React from 'react';
import { cn } from '@/lib/cn';

interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ icon, title, description, action, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex flex-col items-center justify-center gap-3 py-12 text-center',
        className,
      )}
      {...props}
    >
      {icon && (
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          {icon}
        </div>
      )}
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-foreground">{title}</p>
        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  ),
);

EmptyState.displayName = 'EmptyState';

export { EmptyState };
export type { EmptyStateProps };
```

```tsx
// Usage — action slot accepts any ReactNode
<EmptyState
  icon={<InboxIcon className="h-5 w-5" />}
  title="No messages yet"
  description="When you receive a message it will appear here."
  action={
    <Button variant="secondary" onClick={onCompose}>
      Compose message
    </Button>
  }
/>
```

---

## Pre-flight Checklist

Before marking a component done, confirm every item:

- [ ] Props interface extends the native HTML element interface
- [ ] `forwardRef` used; `displayName` set
- [ ] `className` accepted and merged last via `cn()`
- [ ] Variants defined with CVA, not inline ternaries
- [ ] No hard-coded colors — semantic tokens only (`bg-background`, `text-muted-foreground`)
- [ ] No business logic, no data fetching, no direct store reads
- [ ] No raw `@radix-ui/*` imports from outside `components/ui/` — see `radix-ui.md`
- [ ] Named export, no default export
- [ ] Co-located `.test.tsx` with at least render + interaction coverage
- [ ] Not in a barrel file — see `no-barrel-files.md`

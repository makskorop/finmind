---
name: radix-ui
description: Best practices for building design-system base components with Radix UI primitives.
globs: apps/web/**/*.tsx,apps/web/**/*.ts
alwaysApply: false
---

# Radix UI — Base Component Conventions

Radix provides unstyled, accessible primitives. Our job is to wrap them in styled, typed components that form the design system. **Never use Radix primitives directly in feature code** — always go through our wrappers.

## Core Principles

1. **Wrap every primitive** — consumers import from `@/components/`, not from `@radix-ui/*`.
2. **Forward refs** — Radix internals require refs; always use `forwardRef`.
3. **Expose `asChild`** — pass it through when the primitive supports it.
4. **Variants via CVA** — use `class-variance-authority` for variant logic, never inline conditionals.
5. **`displayName`** — set it so React DevTools show a useful name.
6. **Full prop passthrough** — extend `React.ComponentPropsWithoutRef<typeof Primitive.Part>` so all aria attributes, event handlers, and data attributes are available.

---

## File Structure

```
components/
└── ui/
    ├── dialog/
    │   ├── dialog.tsx          ← barrel forbidden; compound component
    │   └── dialog.test.tsx
    ├── button/
    │   ├── button.tsx
    │   └── button.test.tsx
    └── select/
        ├── select.tsx
        └── select.test.tsx
```

---

## Wrapping a Primitive — Button Example

```tsx
// components/ui/button/button.tsx
import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/cn';

const buttonVariants = cva(
  // Base classes — always applied
  'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary:   'bg-primary text-primary-foreground hover:bg-primary/90',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
        ghost:     'hover:bg-accent hover:text-accent-foreground',
        danger:    'bg-destructive text-destructive-foreground hover:bg-destructive/90',
      },
      size: {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
);

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Render as a child element instead of <button> (Radix asChild pattern) */
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);

Button.displayName = 'Button';

export { Button, buttonVariants };
export type { ButtonProps };
```

---

## Wrapping a Compound Primitive — Dialog Example

Radix Dialog has multiple parts (`Root`, `Trigger`, `Portal`, `Overlay`, `Content`, `Title`, `Description`, `Close`). Wrap each part.

```tsx
// components/ui/dialog/dialog.tsx
import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { cn } from '@/lib/cn';

// Re-export parts that need no styling changes
const Dialog = DialogPrimitive.Root;
const DialogTrigger = DialogPrimitive.Trigger;
const DialogPortal = DialogPrimitive.Portal;
const DialogClose = DialogPrimitive.Close;

// Styled Overlay
const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-black/50 backdrop-blur-sm',
      'data-[state=open]:animate-in data-[state=closed]:animate-out',
      className,
    )}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

// Styled Content — always renders inside a Portal with Overlay
const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        'fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2',
        'w-full max-w-lg rounded-lg bg-background p-6 shadow-lg',
        className,
      )}
      {...props}
    >
      {children}
    </DialogPrimitive.Content>
  </DialogPortal>
));
DialogContent.displayName = DialogPrimitive.Content.displayName;

const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn('text-lg font-semibold', className)}
    {...props}
  />
));
DialogTitle.displayName = DialogPrimitive.Title.displayName;

const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn('text-sm text-muted-foreground', className)}
    {...props}
  />
));
DialogDescription.displayName = DialogPrimitive.Description.displayName;

export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
};
```

**Usage:**

```tsx
// features/users/components/delete-user-dialog.tsx
import {
  Dialog, DialogTrigger, DialogContent,
  DialogTitle, DialogDescription, DialogClose,
} from '@/components/ui/dialog/dialog';
import { Button } from '@/components/ui/button/button';

export function DeleteUserDialog({ onConfirm }: { onConfirm: () => void }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="danger">Delete</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Delete user?</DialogTitle>
        <DialogDescription>This action cannot be undone.</DialogDescription>
        <div className="flex gap-2 mt-4">
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <Button variant="danger" onClick={onConfirm}>Confirm</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

---

## `asChild` Pattern

`asChild` merges our component's behaviour onto an arbitrary child element. Use it to avoid wrapper DOM nodes.

```tsx
// ✅ Button renders as an <a> — no extra <button> wrapper in the DOM
<Button asChild>
  <a href="/dashboard">Go to Dashboard</a>
</Button>

// ✅ DialogTrigger renders as our Button — inherits Button styling + opens dialog
<DialogTrigger asChild>
  <Button variant="ghost">Open</Button>
</DialogTrigger>
```

---

## `cn` Utility

Every styled component accepts `className` and merges it via `cn` (a thin wrapper around `clsx` + `tailwind-merge`):

```ts
// lib/cn.ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
```

This ensures that consumer class overrides win over defaults without duplication.

---

## Accessibility Rules

Radix handles ARIA roles, keyboard navigation, and focus management automatically. Our responsibilities:

- **Always provide `DialogTitle` and `DialogDescription`** — Radix will warn if Title is missing (`aria-labelledby`).
- **Don't remove `role` or `aria-*` attributes** — if you need to hide content from screen readers, use Radix's `VisuallyHidden` primitive, not `aria-hidden`.
- **Test with keyboard** — Tab, Escape, Enter, Arrow keys must all work.

```tsx
import * as VisuallyHidden from '@radix-ui/react-visually-hidden';

// ✅ Visually hidden title for dialogs that don't need a visible heading
<DialogContent>
  <VisuallyHidden.Root>
    <DialogTitle>Confirm action</DialogTitle>
  </VisuallyHidden.Root>
  ...
</DialogContent>
```

---

## Checklist

- [ ] All Radix imports are wrapped in `components/ui/` — no raw `@radix-ui/*` in feature code
- [ ] `forwardRef` used on every component
- [ ] `displayName` set
- [ ] Props interface extends `React.ComponentPropsWithoutRef<typeof Primitive.Part>`
- [ ] Variants use CVA, not inline ternaries
- [ ] `className` merged with `cn()`
- [ ] `asChild` forwarded where the primitive supports it
- [ ] Accessibility requirements satisfied (title, descriptions, keyboard nav)

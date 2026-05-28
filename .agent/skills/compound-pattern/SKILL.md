---
name: compound-pattern
description: Compound component pattern for React — context-sharing parent + sub-components with TypeScript.
globs: apps/web/**/*.tsx,apps/web/**/*.ts
alwaysApply: false
---

# Compound Component Pattern

## What It Is

A compound component is a set of components that share implicit state through context. The parent manages state; sub-components consume it without prop drilling.

```tsx
// Consumer API — clean, readable, flexible
<Card>
  <Card.Header>
    <Card.Title>Analytics</Card.Title>
  </Card.Header>
  <Card.Body>...</Card.Body>
  <Card.Footer>
    <Card.Action onClick={handleExport}>Export</Card.Action>
  </Card.Footer>
</Card>
```

## When to Use It

Use the compound pattern when:

- A component has multiple related sub-parts that need to share state (selected item, open/closed, active index).
- You want to give consumers layout flexibility (move sub-parts around, omit optional ones).
- Prop drilling through 2+ levels would otherwise be required.
- You're building a reusable UI primitive (Tabs, Accordion, Dropdown, Card, Stepper).

Don't use it for simple components with no shared state — a plain `Card` with a `title` prop is fine.

---

## Implementation Pattern

### 1. Create a typed context

```ts
// Always type the context explicitly; never use `undefined` default without a guard hook.
import { createContext, useContext } from 'react';

interface TabsContextValue {
  activeTab: string;
  setActiveTab: (value: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(): TabsContextValue {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('useTabsContext must be used within <Tabs>');
  }
  return context;
}
```

### 2. Build the root component

```tsx
import { useState } from 'react';

interface TabsProps {
  defaultValue: string;
  children: React.ReactNode;
  className?: string;
}

function Tabs({ defaultValue, children, className }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultValue);

  return (
    <TabsContext value={{ activeTab, setActiveTab }}>
      <div className={cn('flex flex-col gap-2', className)}>
        {children}
      </div>
    </TabsContext>
  );
}
```

### 3. Build sub-components

```tsx
interface TabsListProps {
  children: React.ReactNode;
  className?: string;
}

function TabsList({ children, className }: TabsListProps) {
  return (
    <div role="tablist" className={cn('flex border-b', className)}>
      {children}
    </div>
  );
}

interface TabsTriggerProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

function TabsTrigger({ value, children, className }: TabsTriggerProps) {
  const { activeTab, setActiveTab } = useTabsContext();
  const isActive = activeTab === value;

  return (
    <button
      role="tab"
      aria-selected={isActive}
      onClick={() => setActiveTab(value)}
      className={cn(
        'px-4 py-2 text-sm font-medium transition-colors',
        isActive ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground',
        className,
      )}
    >
      {children}
    </button>
  );
}

interface TabsContentProps {
  value: string;
  children: React.ReactNode;
  className?: string;
}

function TabsContent({ value, children, className }: TabsContentProps) {
  const { activeTab } = useTabsContext();
  if (activeTab !== value) return null;

  return (
    <div role="tabpanel" className={cn('py-4', className)}>
      {children}
    </div>
  );
}
```

### 4. Attach sub-components to the root

```ts
// Attach as static properties — this is the compound pattern's signature
Tabs.List    = TabsList;
Tabs.Trigger = TabsTrigger;
Tabs.Content = TabsContent;

export { Tabs };
```

### 5. Full usage

```tsx
import { Tabs } from '@/components/ui/tabs/tabs';

export function SettingsPage() {
  return (
    <Tabs defaultValue="profile">
      <Tabs.List>
        <Tabs.Trigger value="profile">Profile</Tabs.Trigger>
        <Tabs.Trigger value="security">Security</Tabs.Trigger>
        <Tabs.Trigger value="billing">Billing</Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content value="profile">
        <ProfileForm />
      </Tabs.Content>
      <Tabs.Content value="security">
        <SecuritySettings />
      </Tabs.Content>
      <Tabs.Content value="billing">
        <BillingInfo />
      </Tabs.Content>
    </Tabs>
  );
}
```

---

## Full TypeScript File Template

```tsx
// components/ui/tabs/tabs.tsx
import * as React from 'react';
import { createContext, useContext, useState } from 'react';
import { cn } from '@/lib/cn';

// ─── Context ────────────────────────────────────────────────────────────────

interface TabsContextValue {
  activeTab: string;
  setActiveTab: (value: string) => void;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(): TabsContextValue {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tabs sub-components must be used inside <Tabs>');
  return ctx;
}

// ─── Root ────────────────────────────────────────────────────────────────────

interface TabsProps {
  defaultValue: string;
  children: React.ReactNode;
  className?: string;
}

function Tabs({ defaultValue, children, className }: TabsProps) {
  const [activeTab, setActiveTab] = useState(defaultValue);
  return (
    <TabsContext value={{ activeTab, setActiveTab }}>
      <div className={cn('flex flex-col', className)}>{children}</div>
    </TabsContext>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function TabsList({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div role="tablist" className={cn('flex border-b', className)}>{children}</div>;
}

function TabsTrigger({ value, children, className }: { value: string; children: React.ReactNode; className?: string }) {
  const { activeTab, setActiveTab } = useTabsContext();
  return (
    <button
      role="tab"
      aria-selected={activeTab === value}
      onClick={() => setActiveTab(value)}
      className={cn('px-4 py-2 text-sm', activeTab === value && 'border-b-2 border-primary', className)}
    >
      {children}
    </button>
  );
}

function TabsContent({ value, children, className }: { value: string; children: React.ReactNode; className?: string }) {
  const { activeTab } = useTabsContext();
  if (activeTab !== value) return null;
  return <div role="tabpanel" className={cn('py-4', className)}>{children}</div>;
}

// ─── Attach ──────────────────────────────────────────────────────────────────

Tabs.List    = TabsList;
Tabs.Trigger = TabsTrigger;
Tabs.Content = TabsContent;

export { Tabs };
```

---

## Compound + Radix UI

When wrapping a Radix compound primitive (e.g. `@radix-ui/react-tabs`), apply the same attachment pattern on top of the Radix wrappers:

```tsx
import * as TabsPrimitive from '@radix-ui/react-tabs';

const Tabs        = TabsPrimitive.Root;           // Radix manages the state
const TabsList    = React.forwardRef<...>(...)    // styled wrapper
const TabsTrigger = React.forwardRef<...>(...)    // styled wrapper
const TabsContent = React.forwardRef<...>(...)    // styled wrapper

// Attach for compound API
Tabs.List    = TabsList;
Tabs.Trigger = TabsTrigger;
Tabs.Content = TabsContent;

export { Tabs };
```

Radix handles accessibility (keyboard navigation, ARIA roles) — no custom context needed.

---

## Rules

- **Guard hook always throws** — never return `null` from `useXxxContext`; throw a descriptive error.
- **Sub-components are not exported individually** — consumers import only the root and use dot notation.
- **Keep state in the root** — sub-components are purely presentational; no local state in sub-components that should be shared.
- **Avoid nesting compound components** — if you need two independent instances on a page, that's fine; if you're nesting `<Tabs>` inside `<Tabs>`, reconsider the design.
- **One context per compound family** — don't share context across unrelated compound components.

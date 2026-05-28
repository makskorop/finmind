---
name: react-file-structure
description: Enforces React frontend file and folder structure conventions in the monorepo.
globs: apps/web/**/*.ts,apps/web/**/*.tsx,apps/web/**/*.css
alwaysApply: false
---

# React Frontend — File & Folder Structure

All React source lives under `apps/web/src/`. Follow this structure exactly.

## Top-Level Directory Layout

```
apps/web/src/
├── app/                  # App shell: router, providers, global layout
│   ├── app.tsx
│   ├── router.tsx        # Route definitions (React Router / TanStack Router)
│   └── providers.tsx     # Composed root providers (Query, Theme, Auth…)
│
├── features/             # Vertical slices — one folder per domain feature
│   └── [feature-name]/   # kebab-case folder
│       ├── components/   # UI components used only in this feature
│       ├── hooks/        # Hooks scoped to this feature
│       ├── api/          # React Query definitions for this feature
│       ├── store/        # Zustand slices for this feature (if any)
│       ├── types.ts      # Feature-local TypeScript types
│       └── utils.ts      # Feature-local pure utilities
│
├── components/           # Shared, reusable UI components (design system)
│   └── ui/
│       └── [component-name]/   # kebab-case folder
│           ├── [component-name].tsx
│           └── [component-name].test.tsx
│
├── hooks/                # Shared hooks used across features
├── lib/                  # Third-party wrappers, SDK clients, config
├── store/                # Global Zustand stores
├── types/                # Global TypeScript types and interfaces
├── utils/                # Shared pure utilities
└── assets/               # Static assets (images, fonts, icons)
```

## Feature Folder Rules

Each feature is a **self-contained vertical slice**. Features **must not import from each other**.
Cross-feature data flows through the global `store/` or shared `hooks/`.

```
features/
├── auth/
│   ├── components/
│   │   ├── login-form.tsx
│   │   └── login-form.test.tsx
│   ├── hooks/
│   │   └── use-auth.ts
│   ├── api/
│   │   └── auth.queries.ts
│   ├── store/
│   │   └── auth.store.ts
│   └── types.ts
│
├── dashboard/
│   ├── components/
│   │   ├── dashboard-page.tsx
│   │   └── stat-card.tsx
│   ├── hooks/
│   │   └── use-dashboard-stats.ts
│   └── api/
│       └── dashboard.queries.ts
```

## Component File Conventions

### One component per file

```tsx
// ✅ user-avatar.tsx — single export, filename is kebab-case, export is PascalCase
export function UserAvatar({ userId }: UserAvatarProps) { ... }
```

### Props interface in the same file

```ts
// ✅
interface UserAvatarProps {
  userId: string;
  size?: 'sm' | 'md' | 'lg';
}

export function UserAvatar({ userId, size = 'md' }: UserAvatarProps) { ... }
```

### Co-locate tests with the component

```
components/ui/
└── user-avatar/
    ├── user-avatar.tsx
    └── user-avatar.test.tsx
```

### Named exports only — no default exports

```ts
// ✅
export function LoginForm() { ... }

// ❌
export default function LoginForm() { ... }
```

## API / Query Files

Use React Query. Group queries and mutations by feature.

```ts
// features/auth/api/auth.queries.ts
import { useMutation } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { LoginPayload, AuthResponse } from '../types';

export function useLoginMutation() {
  return useMutation({
    mutationFn: (payload: LoginPayload) =>
      apiClient.post<AuthResponse>('/auth/login', payload),
  });
}
```

## Hook File Conventions

```ts
// hooks/use-current-user.ts
export function useCurrentUser() { ... }   // ✅ named export, matches filename
```

One hook per file. Hook filename matches the exported function name.

## Naming Conventions

See `naming-conventions.md` for the full reference. Quick summary:

| Artifact | File / Folder name | Export name |
|---|---|---|
| Component file | `user-avatar.tsx` | `UserAvatar` |
| Component folder | `user-avatar/` | — |
| Hook file | `use-current-user.ts` | `useCurrentUser` |
| Query/mutation file | `auth.queries.ts` | `useLoginMutation` |
| Type file | `auth.types.ts` | `AuthState` |
| Utility file | `format-date.ts` | `formatDate` |
| Feature folder | `user-profile/` | — |
| Store file | `auth.store.ts` | `useAuthStore` |
| CSS Module | `user-avatar.module.css` | — |

**File and folder names are always kebab-case. See `file-naming.md`.**

## Pages vs Components

- **Pages** live in `features/[feature]/components/[feature-name]-page.tsx`
- Pages are thin — they compose feature components and pass route params
- No business logic in page files; delegate to hooks and child components

```tsx
// features/users/components/user-detail-page.tsx
export function UserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: user } = useUserQuery(id);
  return <UserDetailView user={user} />;
}
```

## Imports Order (enforce via ESLint `import/order`)

```ts
// 1. External packages
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

// 2. Internal aliases (@/)
import { apiClient } from '@/lib/api-client';
import { Button } from '@/components/ui/button/button';

// 3. Relative imports (same feature)
import { UserAvatar } from './user-avatar';
import type { UserCardProps } from './types';
```

---
name: no-barrel-files
description: Prohibit barrel (index.ts re-export) files in frontend and backend apps. Direct imports only. Does NOT apply to shared packages.
globs: apps/web/**/*.ts,apps/web/**/*.tsx,apps/api/**/*.ts
alwaysApply: false
---

# No Barrel Files

Barrel files (`index.ts` that re-export other modules) are **forbidden** in `apps/web` and `apps/api`.
This rule does **not** apply to `packages/shared-types`, `libs/shared`, or any shared library — barrel files are acceptable there.

## ❌ Never Do This

```ts
// apps/web/src/features/auth/index.ts  ← DO NOT CREATE
export { LoginForm } from './login-form';
export { useAuth } from './use-auth';
export { authStore } from './auth-store';
```

```ts
// apps/api/src/users/index.ts  ← DO NOT CREATE
export { UsersService } from './users.service';
export { UsersController } from './users.controller';
export { User } from './user.entity';
```

```ts
// ❌ Importing from a barrel
import { LoginForm, useAuth } from '@/features/auth';
import { UsersService } from '../users';
```

## ✅ Always Do This

```ts
// ✅ Import directly from the source file
import { LoginForm } from '@/features/auth/login-form';
import { useAuth } from '@/features/auth/use-auth';
```

```ts
// ✅ NestJS — import directly
import { UsersService } from '../users/users.service';
import { User } from '../users/user.entity';
```

## Why

- Barrel files create **circular dependency** traps that are hard to debug.
- They cause **bloated bundles** — tree-shaking can't eliminate transitive re-exports reliably.
- They **hide the true dependency graph**; direct imports make it explicit.
- They slow down TypeScript's language server and build times in large monorepos.
- NestJS's DI and module system is already a discoverability layer — barrels add no value.

## Enforcement Rules

1. **Never create `index.ts`** inside `apps/web/src` or `apps/api/src` subtrees whose sole purpose is re-exporting.
2. An `index.ts` is allowed **only** if it contains actual logic (e.g., a React component defined inline, a NestJS module class, or a standalone utility) — not re-exports of sibling files.
3. When refactoring, replace any barrel import you encounter with a direct import.
4. Do not suggest barrel files as a "cleaner" alternative — they are not cleaner here.

## Path Aliases (use these instead of deep relative paths)

Configure `tsconfig.json` path aliases so direct imports stay readable:

```jsonc
// tsconfig.json (frontend)
{
  "compilerOptions": {
    "paths": {
      "@/features/*": ["src/features/*"],
      "@/components/*": ["src/components/*"],
      "@/hooks/*": ["src/hooks/*"],
      "@/lib/*": ["src/lib/*"]
    }
  }
}
```

```ts
// ✅ Clean direct import with alias — no barrel needed
import { LoginForm } from '@/features/auth/login-form';
import { useCurrentUser } from '@/hooks/use-current-user';
```

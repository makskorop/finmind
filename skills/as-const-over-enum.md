---
name: as-const-over-enum
description: Prefer `as const` objects over TypeScript enums for all constant sets.
globs: apps/**/*.ts,apps/**/*.tsx,packages/**/*.ts
alwaysApply: true
---

# Prefer `as const` Objects over TypeScript Enums

## The Rule

Use `as const` objects instead of TypeScript `enum`. The only exception is TypeORM column definitions that explicitly require an `enum` type.

## Why Enums Are Problematic

1. **Runtime artifact**: enums compile to an IIFE and an object — unexpected bundle overhead.
2. **Numeric enums are unsafe**: `Direction.Up` is `0`, and `0` is assignable to `Direction` — TypeScript does not catch this.
3. **String enums behave better but are still redundant** when `as const` provides the same type safety with less magic.
4. **No reverse mapping needed** in typical app code — `as const` covers all real use cases.
5. **Const enums are fragile**: they are erased at compile time and break with `isolatedModules` (required for Vite, esbuild, Babel).

## The Pattern

```ts
// ❌ TypeScript enum
enum UserRole {
  Admin = 'admin',
  Viewer = 'viewer',
  Editor = 'editor',
}

// ✅ as const object
const USER_ROLES = {
  ADMIN: 'admin',
  VIEWER: 'viewer',
  EDITOR: 'editor',
} as const;

// Derive the union type
type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];
// => 'admin' | 'viewer' | 'editor'
```

## Deriving Types

```ts
// Full value union
type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];
// => 'admin' | 'viewer' | 'editor'

// Key union (rarely needed, but available)
type UserRoleKey = keyof typeof USER_ROLES;
// => 'ADMIN' | 'VIEWER' | 'EDITOR'
```

## Usage in Code

```ts
// ✅ Reference values through the object
function hasAdminAccess(role: UserRole): boolean {
  return role === USER_ROLES.ADMIN;
}

// ✅ Exhaustive switch with discriminated union
function getRoleLabel(role: UserRole): string {
  switch (role) {
    case USER_ROLES.ADMIN:  return 'Administrator';
    case USER_ROLES.VIEWER: return 'Viewer';
    case USER_ROLES.EDITOR: return 'Editor';
    default: {
      const _exhaustive: never = role;
      return _exhaustive;
    }
  }
}

// ✅ Array of all values
const ALL_ROLES = Object.values(USER_ROLES);
// => ['admin', 'viewer', 'editor']
```

## Shared Package — Define Once, Use Everywhere

```ts
// packages/shared-types/src/constants/roles.ts
export const USER_ROLES = {
  ADMIN: 'admin',
  VIEWER: 'viewer',
  EDITOR: 'editor',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];
```

```ts
// apps/api — uses the class-validator decorator with the derived values
import { IsIn } from 'class-validator';
import { USER_ROLES, type UserRole } from '@repo/shared';

export class AssignRoleDto {
  @IsIn(Object.values(USER_ROLES))
  role: UserRole;
}
```

```tsx
// apps/web — no difference from enum usage
import { USER_ROLES, type UserRole } from '@repo/shared';

if (user.role === USER_ROLES.ADMIN) { ... }
```

## Exception — TypeORM Column Enums

TypeORM requires a native TypeScript enum for `@Column({ type: 'enum', enum: ... })`. This is the only permitted use of `enum`:

```ts
// ✅ Allowed — TypeORM requires an actual enum here
import { USER_ROLES } from '@repo/shared';

@Entity('users')
export class User {
  // TypeORM needs a string enum for the DB column type
  @Column({ type: 'enum', enum: USER_ROLES })
  role: UserRole;
}
```

Alternatively, pass `Object.values(USER_ROLES)` as the enum array — check your TypeORM version for support.

## Checklist

- [ ] No `enum` keyword outside of TypeORM column definitions
- [ ] Every `as const` object is named in SCREAMING_SNAKE_CASE
- [ ] The derived type alias is exported alongside the object
- [ ] Constants that are shared between frontend and backend live in `packages/shared-types`

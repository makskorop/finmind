---
name: typescript-conventions
description: TypeScript strict conventions for the entire monorepo — types, inference, generics, and forbidden patterns.
globs: apps/**/*.ts,apps/**/*.tsx,packages/**/*.ts
alwaysApply: true
---

# TypeScript Conventions

## Strict Mode is Non-Negotiable

All packages and apps have `"strict": true` in their `tsconfig.json`. Never disable or work around strict checks.

---

## Naming

See `naming-conventions.md` for the full reference. Short version:

| What | Case |
|---|---|
| Variables, functions, parameters | camelCase |
| Components, classes, interfaces, types | PascalCase |
| `as const` objects and module-level constants | SCREAMING_SNAKE_CASE |

No `I` prefix for interfaces — `UserProfile`, not `IUserProfile`.

---

## Type vs Interface

- Use `interface` for **object shapes** (component props, API payloads, entities).
- Use `type` for **unions, intersections, mapped types, and aliases**.

```ts
// ✅ interface for objects
interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
}

// ✅ type for unions/aliases
type UserRole = 'admin' | 'viewer' | 'editor';
type Nullable<T> = T | null;
type UpdatePayload<T> = Partial<Omit<T, 'id' | 'createdAt'>>;
```

---

## No `any` — Use `unknown` or Generics

```ts
// ❌
function parseResponse(data: any) { return data.result; }

// ✅
function parseResponse<T>(data: unknown): T {
  return (data as Record<string, T>).result;
}
```

`any` is banned. Use `// eslint-disable-next-line @typescript-eslint/no-explicit-any` with a comment only if truly unavoidable (legacy interop, test mocks via `as unknown as X`).

---

## No Non-Null Assertions (`!`)

```ts
// ❌
const user = getUser()!;

// ✅ — handle null/undefined explicitly
const user = getUser();
if (!user) throw new Error('User not found');
```

Exception: when a type guard is performed two lines above and the result is obvious.

---

## Explicit Return Types on Public APIs

```ts
// ✅ — service method
async findAll(): Promise<User[]> {
  return this.usersRepo.find();
}

// ✅ — hook
export function useAuth(): { user: User | null; logout: () => void } { ... }

// ✅ — internal helper, inference is fine
function buildWhereClause(filters: UserFilters) {
  return { ...filters };
}
```

---

## `as const` Objects over Enums

Prefer `as const` objects over TypeScript `enum`. See `as-const-over-enum.md` for the full rationale and patterns.

```ts
// ❌
enum UserRole { Admin = 'admin', Viewer = 'viewer' }

// ✅
const USER_ROLES = {
  ADMIN: 'admin',
  VIEWER: 'viewer',
} as const;

type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];
// => 'admin' | 'viewer'
```

Exception: TypeORM `@Column({ type: 'enum', enum: ... })` requires an actual enum — use it there only.

---

## Discriminated Unions over Optional Fields

```ts
// ❌ — ambiguous
interface ApiResponse<T> {
  data?: T;
  error?: string;
  loading?: boolean;
}

// ✅ — exhaustive, self-documenting
type ApiState<T> =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };
```

---

## Utility Types

Use built-in utility types — don't reimplement them:

```ts
type CreateDto   = Omit<User, 'id' | 'createdAt'>;
type UpdateDto   = Partial<CreateDto>;
type UserSummary = Pick<User, 'id' | 'name' | 'email'>;
```

---

## Type-Only Imports

Always use `import type` for type-only imports (required by `verbatimModuleSyntax`):

```ts
// ✅
import type { User } from './entities/user.entity';
import type { CreateUserDto } from './dto/create-user.dto';

// ❌ — when used only as a type
import { User } from './entities/user.entity';
```

---

## Forbidden Patterns

| Pattern | Reason | Alternative |
|---|---|---|
| `any` | Disables type safety | `unknown`, generics |
| `!` non-null assertion | Hides runtime errors | Guard check or optional chaining |
| `// @ts-ignore` | Suppresses real errors | Fix the root cause |
| `Object` / `{}` type | Accepts everything | `Record<string, unknown>` or specific type |
| `Function` type | Too broad | Explicit signature `(x: string) => void` |
| `enum` (except TypeORM) | Runtime artifact | `as const` object — see `as-const-over-enum.md` |
| `I` prefix on interfaces | Noise | `UserProfile` not `IUserProfile` |

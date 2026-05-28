---
name: naming-conventions
description: Naming case conventions — camelCase variables, PascalCase components/types/interfaces/enums, SCREAMING_SNAKE_CASE constants.
globs: apps/**/*.ts,apps/**/*.tsx,packages/**/*.ts
alwaysApply: true
---

# Naming Conventions

## Quick Reference

| What | Case | Example |
|---|---|---|
| Variables | camelCase | `userName`, `isLoading`, `fetchedData` |
| Functions | camelCase | `formatDate()`, `handleSubmit()` |
| React hooks | camelCase with `use` prefix | `useCurrentUser()`, `useAuthStore()` |
| Parameters | camelCase | `userId`, `onSuccess` |
| Object keys | camelCase | `{ firstName: '...' }` |
| React components | PascalCase | `UserAvatar`, `LoginForm` |
| Classes | PascalCase | `UsersService`, `GlobalExceptionFilter` |
| Interfaces | PascalCase | `UserProfile`, `ApiError` |
| Types | PascalCase | `UserRole`, `ApiState<T>` |
| Enums (when used) | PascalCase (name) + PascalCase (members) | `HttpMethod.Get` |
| `as const` objects | SCREAMING_SNAKE_CASE (name) + SCREAMING_SNAKE_CASE (keys) | `USER_ROLES.ADMIN` |
| Constants | SCREAMING_SNAKE_CASE | `MAX_RETRY_COUNT`, `BASE_URL` |
| Enum-like `as const` | SCREAMING_SNAKE_CASE | `HTTP_STATUS.NOT_FOUND` |

---

## Variables, Functions, Parameters — camelCase

```ts
// ✅
const userName = 'Alice';
const isLoading = false;
let fetchedData: User[] = [];

function formatDate(isoString: string): string { ... }
function handleSubmit(event: FormEvent): void { ... }

const result = await fetchUserById(userId);
```

```ts
// ❌
const UserName = 'Alice';
const is_loading = false;
function Format_Date(IsoString: string) { ... }
```

---

## React Components — PascalCase

```tsx
// ✅
export function UserAvatar({ userId }: UserAvatarProps) { ... }
export function LoginForm() { ... }
export function StatCard({ label, value }: StatCardProps) { ... }
```

```tsx
// ❌
export function userAvatar() { ... }
export function login_form() { ... }
```

---

## Interfaces and Types — PascalCase

```ts
// ✅ Interfaces
interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
}

interface ApiError {
  statusCode: number;
  message: string;
}

// ✅ Types
type UserRole = 'admin' | 'viewer' | 'editor';
type Nullable<T> = T | null;
type ApiState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: string };
```

```ts
// ❌
interface userProfile { ... }
type user_role = 'admin' | 'viewer';
```

**No `I` prefix for interfaces** — `UserProfile`, not `IUserProfile`.

---

## Constants — SCREAMING_SNAKE_CASE

```ts
// ✅ Module-level constants
const MAX_RETRY_COUNT = 3;
const BASE_URL = 'https://api.example.com';
const DEFAULT_PAGE_SIZE = 20;
```

```ts
// ❌
const maxRetryCount = 3;
const baseUrl = 'https://api.example.com';
const DEFAULT_pageSize = 20;
```

> A "constant" is a module-level value that never changes. Local variables inside functions are camelCase even when never reassigned.

```ts
// ✅ — local variable, camelCase is correct here
function getLabel(role: UserRole): string {
  const label = ROLE_LABELS[role];
  return label ?? 'Unknown';
}
```

---

## `as const` Objects — SCREAMING_SNAKE_CASE (Object) + SCREAMING_SNAKE_CASE (Keys)

Prefer `as const` objects over TypeScript enums. See `as-const-over-enum.md` for full rationale.

```ts
// ✅
const USER_ROLES = {
  ADMIN: 'admin',
  VIEWER: 'viewer',
  EDITOR: 'editor',
} as const;

type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];
// => 'admin' | 'viewer' | 'editor'

const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
} as const;
```

```ts
// ❌
const userRoles = { admin: 'admin' } as const;
const UserRoles = { Admin: 'admin' } as const;
```

---

## NestJS Classes and Decorators

```ts
// ✅ Classes: PascalCase
@Injectable()
export class UsersService { ... }

@Controller('users')
export class UsersController { ... }

@Module({ ... })
export class UsersModule { ... }

@Entity('users')
export class User { ... }
```

---

## Boolean Naming

Boolean variables should read as a yes/no question:

```ts
// ✅
const isLoading = true;
const hasPermission = false;
const canEdit = user.role === USER_ROLES.ADMIN;
const shouldRedirect = !isAuthenticated;

// ❌
const loading = true;
const permission = false;
const editAllowed = false;
```

---

## Event Handler Naming

```tsx
// ✅ Props: on + PascalCase event
interface CardProps {
  onDelete: () => void;
  onEditClick: (id: string) => void;
}

// ✅ Handlers inside component: handle + PascalCase event
function UserCard({ onDelete }: CardProps) {
  function handleDeleteClick() {
    // ...
    onDelete();
  }
  return <button onClick={handleDeleteClick}>Delete</button>;
}
```

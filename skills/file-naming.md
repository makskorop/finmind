---
name: file-naming
description: Kebab-case file naming convention for all source files and folders across the monorepo.
globs: apps/**/*,packages/**/*
alwaysApply: true
---

# File Naming — Kebab Case

All source files and folders use **kebab-case**. The exported symbol (class, function, const) keeps its own casing rule — only the **filename** is kebab-case.

## Rule

```
user-avatar.tsx           ✅
use-current-user.ts       ✅
user-profile-card.tsx     ✅
create-user.dto.ts        ✅
jwt-auth.guard.ts         ✅

UserAvatar.tsx            ❌
useCurrentUser.ts         ❌
UserProfileCard.tsx       ❌
```

## Filename ≠ Export Name

```tsx
// File: user-avatar.tsx  ← kebab-case filename
export function UserAvatar() { ... }  // ← PascalCase export — this is correct
```

```ts
// File: use-current-user.ts  ← kebab-case filename
export function useCurrentUser() { ... }  // ← camelCase export — this is correct
```

## Reference by Artifact Type

| Artifact | File name |
|---|---|
| React component | `user-avatar.tsx` |
| React page | `user-detail-page.tsx` |
| React hook | `use-current-user.ts` |
| React context | `auth-context.tsx` |
| Component folder | `user-avatar/` |
| Feature folder | `user-profile/` |
| NestJS service | `users.service.ts` |
| NestJS controller | `users.controller.ts` |
| NestJS module | `users.module.ts` |
| NestJS DTO | `create-user.dto.ts` |
| NestJS entity | `user.entity.ts` |
| NestJS guard | `jwt-auth.guard.ts` |
| NestJS filter | `http-exception.filter.ts` |
| NestJS interceptor | `logging.interceptor.ts` |
| Test file | `user-avatar.test.tsx` |
| Type file | `user.types.ts` |
| Constants file | `app.constants.ts` |
| Utility file | `format-date.ts` |
| Config file | `database.config.ts` |

## Exceptions

| Exception | Reason |
|---|---|
| `README.md`, `CHANGELOG.md` | Community documentation convention |
| `Dockerfile`, `Makefile` | Build tooling convention |
| DB migration files | ORM-generated timestamps, do not rename |

## Why Kebab Case

- Works identically on case-insensitive (macOS, Windows) and case-sensitive (Linux, CI) file systems — no import mismatch bugs.
- Predictable: one rule for every file, no per-artifact decision.
- Consistent with URLs, CSS classes, and npm package names.

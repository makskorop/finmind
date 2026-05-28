---
name: monorepo-imports
description: Import conventions across the monorepo — workspace packages, cross-app imports, shared package usage.
globs: apps/**/*.ts,apps/**/*.tsx,packages/**/*.ts
alwaysApply: true
---

# Monorepo Import Conventions

## Monorepo Structure Assumptions

```
/
├── apps/
│   ├── web/     # React app
│   └── api/      # NestJS app
├── packages/
│   └── shared-types/       # Shared types, DTOs, constants, utils
│       ├── src/
│       │   ├── types/
│       │   ├── dto/
│       │   ├── constants/
│       │   └── utils/
│       └── package.json  # name: "@repo/shared"
└── package.json          # pnpm/npm workspaces
```

## Import Priority Order

Within any file, imports must be ordered:

1. Node built-ins (`node:path`, `node:fs`)
2. External npm packages (`react`, `@nestjs/common`)
3. Internal monorepo workspace packages (`@repo/shared`)
4. App-level aliases (`@/features/…`, `@/components/…`)
5. Relative imports (`./`, `../`)
6. Type-only imports (same order, grouped at end or inline with `import type`)

```ts
// ✅ Correct order
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';

import type { CreateUserDto } from '@repo/shared';

import { User } from './entities/user.entity';
import type { Repository } from 'typeorm';
```

## Shared Package Usage

Import shared types, DTOs, and constants from `@repo/shared`. **Never copy-paste types between frontend and backend.**

```ts
// ✅ Both apps import from shared
// apps/web/src/features/users/api/users.queries.ts
import type { UserDto, CreateUserDto } from '@repo/shared';

// apps/api/src/modules/users/users.controller.ts
import type { UserDto } from '@repo/shared';
import { CreateUserDto } from '@repo/shared';   // class import for class-validator
```

## Cross-App Imports are Forbidden

`apps/web` and `apps/api` must **never** import from each other.

```ts
// ❌ FORBIDDEN — backend importing from frontend
import { SomeUtil } from '../../frontend/src/utils/someUtil';

// ❌ FORBIDDEN — frontend importing from backend
import { UsersService } from '../../backend/src/modules/users/users.service';
```

If code needs to be shared between both apps, move it to `packages/shared-types`.

## Shared Package Rules

- `packages/shared-types` may contain: TypeScript interfaces/types, Zod/class-validator DTOs, constants, and pure utility functions.
- `packages/shared-types` must **never** import from `apps/web` or `apps/api`.
- `packages/shared-types` must **never** import React or NestJS framework code.
- Keep shared pure: no side effects, no framework dependencies.

## Path Alias Configuration

Each app defines its own aliases. Never use deep `../../../` relative paths — configure and use aliases.

```jsonc
// apps/web/tsconfig.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

```jsonc
// apps/api/tsconfig.json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

```ts
// ✅ Use alias — not relative
import { Button } from '@/components/Button/Button';   // frontend
import { UsersService } from '@/modules/users/users.service';  // backend

// ❌ Avoid deep relative paths
import { Button } from '../../../components/Button/Button';
```

## Re-exporting from Shared (the one place barrels are allowed)

`packages/shared-types/src/index.ts` may use barrel exports — this is the public API surface of the package.
Keep it intentional: only export what consumers actually need.

```ts
// packages/shared-types/src/index.ts  ✅ Barrel allowed here
export type { UserDto, CreateUserDto, UpdateUserDto } from './dto/user.dto';
export type { PaginatedResponse, ApiError } from './types/api.types';
export { USER_ROLES, HTTP_STATUS } from './constants';
```

## Dependency Rules Summary

| From \ To         | `@repo/shared` | `apps/web` | `apps/api` |
|-------------------|:--------------:|:---------------:|:--------------:|
| `apps/web`   | ✅              | —               | ❌              |
| `apps/api`    | ✅              | ❌               | —              |
| `packages/shared-types` | (internal only) | ❌               | ❌              |

---
name: git-conventions
description: Git commit message format and pull request conventions for the monorepo.
globs: ""
alwaysApply: true
---

# Git Conventions

## Commit Message Format (Conventional Commits)

```
<type>(<scope>): <short description>

[optional body]

[optional footer: BREAKING CHANGE / closes #issue]
```

### Types

| Type       | When to use |
|------------|-------------|
| `feat`     | New feature |
| `fix`      | Bug fix |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `chore`    | Build process, deps update, tooling |
| `test`     | Adding or updating tests |
| `docs`     | Documentation only |
| `perf`     | Performance improvement |
| `ci`       | CI/CD configuration changes |

### Scopes

Use a scope that maps to the affected area of the monorepo:

| Scope        | Meaning |
|--------------|---------|
| `frontend`   | `apps/web` changes |
| `backend`    | `apps/api` changes |
| `shared`     | `packages/shared-types` changes |
| `deps`       | Dependency updates |
| `config`     | Root-level config (tsconfig, eslint, etc.) |
| `[module]`   | Specific NestJS module, e.g. `users`, `auth` |
| `[feature]`  | Specific React feature, e.g. `dashboard`, `auth` |

### Examples

```
feat(backend/users): add pagination to GET /users endpoint

fix(frontend/auth): clear token on 401 response

refactor(shared): rename UserDto fields to camelCase

chore(deps): upgrade @nestjs/core to 10.4.0

test(backend/users): add edge cases for findOneOrThrow

feat(frontend/dashboard): add StatCard component
```

### Rules

- Use **imperative mood**: "add", not "added" or "adds".
- Subject line max **72 characters**.
- No period at the end of the subject line.
- Body explains **why**, not what (the diff shows what).

## Branch Naming

```
<type>/<scope>-<short-description>

feat/users-pagination
fix/auth-token-refresh
chore/upgrade-nestjs
refactor/shared-dto-rename
```

## Pull Request Rules

- One logical change per PR.
- PR title follows the same format as a commit message.
- Every PR must include tests for new behavior.
- Breaking changes in `packages/shared-types` require updating both apps in the same PR.
- Do not merge with failing CI.

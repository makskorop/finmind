---
name: error-handling
description: Error handling conventions — NestJS exceptions, React error boundaries, and API error contracts.
globs: apps/**/*.ts,apps/**/*.tsx
alwaysApply: false
---

# Error Handling Conventions

## Shared Error Contract (`packages/shared-types`)

Define the API error shape once and use it in both apps.

```ts
// packages/shared-types/src/types/api.types.ts
export interface ApiError {
  statusCode: number;
  message: string;
  errors?: Record<string, string[]>;  // field-level validation errors
}
```

---

## Backend — NestJS

### Use Built-in HTTP Exceptions

Always throw NestJS's built-in exceptions — never throw raw `Error` in a service.

```ts
// ✅
import { NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';

// In service
if (!user) throw new NotFoundException(`User ${id} not found`);
if (emailTaken) throw new ConflictException('Email already in use');
```

### Global Exception Filter

Register one global exception filter in `main.ts`. Do not handle exceptions inside controllers.

```ts
// common/filters/http-exception.filter.ts
import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import type { ApiError } from '@repo/shared';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const body: ApiError = {
      statusCode: status,
      message:
        exception instanceof HttpException
          ? (exception.getResponse() as Record<string, string>).message ?? exception.message
          : 'Internal server error',
    };

    response.status(status).json(body);
  }
}
```

```ts
// main.ts
app.useGlobalFilters(new GlobalExceptionFilter());
app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
```

### Validation Errors Flow Automatically

With `ValidationPipe({ whitelist: true })`, DTO validation errors are thrown as `BadRequestException` automatically. Do not re-validate in services.

### Never Swallow Errors

```ts
// ❌ — silently swallows
try {
  await this.usersRepo.save(user);
} catch {
  return null;
}

// ✅ — let the filter handle it, or re-throw with context
try {
  return await this.usersRepo.save(user);
} catch (err) {
  throw new InternalServerErrorException('Failed to save user');
}
```

---

## Frontend — React

### API Error Handling with React Query

```ts
// lib/api-client.ts — axios instance that normalises errors
import axios from 'axios';
import type { ApiError } from '@repo/shared';

export const apiClient = axios.create({ baseURL: '/api' });

apiClient.interceptors.response.use(
  res => res.data,
  err => {
    const apiError: ApiError = err.response?.data ?? {
      statusCode: 500,
      message: 'An unexpected error occurred',
    };
    return Promise.reject(apiError);
  },
);
```

```tsx
// features/users/components/user-list.tsx
export function UserList() {
  const { data, error, isPending } = useUsersQuery();

  if (isPending) return <Spinner />;
  if (error) return <ErrorMessage message={error.message} />;

  return <ul>{data.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}
```

### Error Boundaries for Unexpected Errors

Wrap route-level components in an `ErrorBoundary`. Never rely solely on React Query's `error` state for unexpected throws.

```tsx
// app/router.tsx
<ErrorBoundary fallback={<ErrorPage />}>
  <UserDetailPage />
</ErrorBoundary>
```

### Form Validation Errors

Display field-level errors from the API response:

```tsx
// After a mutation error
const mutation = useCreateUserMutation();

function handleSubmit(values: CreateUserDto) {
  mutation.mutate(values, {
    onError: (err) => {
      if (err.errors) {
        // Set field errors in react-hook-form
        Object.entries(err.errors).forEach(([field, messages]) =>
          form.setError(field as keyof CreateUserDto, { message: messages[0] })
        );
      }
    },
  });
}
```

### Never Show Raw Error Objects to Users

```tsx
// ❌
<p>{JSON.stringify(error)}</p>

// ✅
<p>{error.message ?? 'Something went wrong. Please try again.'}</p>
```

## Summary Rules

1. **Backend**: throw typed NestJS exceptions in services, handle globally in filter, never swallow.
2. **Frontend**: normalise API errors in the axios interceptor, handle per-query in components, wrap pages in error boundaries.
3. **Both**: use the shared `ApiError` type as the contract — no ad-hoc error shapes.

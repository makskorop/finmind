---
name: testing-conventions
description: Testing conventions for React frontend (Vitest + Testing Library) and NestJS backend (Jest).
globs: apps/**/*.spec.ts,apps/**/*.test.ts,apps/**/*.test.tsx,apps/**/*.spec.tsx
alwaysApply: false
---

# Testing Conventions

## Frontend — Vitest + React Testing Library

### Co-locate Tests with Source

```
features/auth/components/
├── login-form.tsx
└── login-form.test.tsx    ← same folder as the component
```

### What to Test

- **Test behavior, not implementation.** Query by role, label, or text — not by CSS class or component internals.
- Test the public API of a component (what a user sees and interacts with).
- Don't test implementation details (internal state, private methods, exact DOM structure).

### Component Test Template

```tsx
// login-form.test.tsx
import { render, screen, userEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { LoginForm } from './login-form';

describe('LoginForm', () => {
  it('submits credentials when form is filled and submitted', async () => {
    const onSubmit = vi.fn();
    render(<LoginForm onSubmit={onSubmit} />);

    await userEvent.type(screen.getByLabelText(/email/i), 'user@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'secret');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'secret',
    });
  });

  it('shows an error when email is empty', async () => {
    render(<LoginForm onSubmit={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));
    expect(screen.getByText(/email is required/i)).toBeInTheDocument();
  });
});
```

### Hook Tests

```ts
// hooks/use-counter.test.ts
import { renderHook, act } from '@testing-library/react';
import { useCounter } from './use-counter';

it('increments count', () => {
  const { result } = renderHook(() => useCounter());
  act(() => result.current.increment());
  expect(result.current.count).toBe(1);
});
```

### Mock API Calls with MSW

Use `msw` (Mock Service Worker) for API mocking — not `vi.mock` on the fetch/axios layer.

```ts
// test/mocks/handlers.ts
import { http, HttpResponse } from 'msw';

export const handlers = [
  http.get('/api/users', () =>
    HttpResponse.json([{ id: '1', name: 'Alice' }])
  ),
];
```

---

## Backend — Jest (NestJS default)

### Test File Location

Unit tests co-locate with the source file. E2E tests live in a top-level `test/` folder.

```
modules/users/
├── users.service.ts
└── users.service.spec.ts    ← unit test beside the service

test/
└── users.e2e-spec.ts        ← e2e test at project root
```

### Unit Test — Service Template

Test services in isolation. Mock repositories and external services.

```ts
// users.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';

const mockUser: User = { id: '1', email: 'a@b.com', name: 'Alice', createdAt: new Date() };

describe('UsersService', () => {
  let service: UsersService;
  let repo: jest.Mocked<Repository<User>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            find: jest.fn(),
            findOneBy: jest.fn(),
            create: jest.fn(),
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get(UsersService);
    repo = module.get(getRepositoryToken(User));
  });

  describe('findOneOrThrow', () => {
    it('returns the user when found', async () => {
      repo.findOneBy.mockResolvedValue(mockUser);
      await expect(service.findOneOrThrow('1')).resolves.toEqual(mockUser);
    });

    it('throws NotFoundException when not found', async () => {
      repo.findOneBy.mockResolvedValue(null);
      await expect(service.findOneOrThrow('999')).rejects.toThrow(NotFoundException);
    });
  });
});
```

### E2E Test Template

```ts
// test/users.e2e-spec.ts
import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Users (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  });

  afterAll(() => app.close());

  it('GET /users — returns array', () =>
    request(app.getHttpServer()).get('/users').expect(200).expect(res => {
      expect(Array.isArray(res.body)).toBe(true);
    })
  );
});
```

## General Rules (Both Apps)

- **Never test private methods.** Test through the public interface only.
- **One concept per test.** Each `it()` block covers exactly one behavior.
- **Descriptive test names.** `it('throws NotFoundException when user does not exist')` > `it('error case')`.
- **AAA pattern:** Arrange → Act → Assert. Keep them visually separated.
- **No production logic in test helpers.** Factories and builders only — no assertions inside helpers.
- **Tests must be deterministic.** No `Date.now()`, no `Math.random()` without mocking.

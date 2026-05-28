---
name: testing-backend
description: Backend testing conventions — NestJS unit tests with Jest, integration tests, e2e tests with Supertest, and test factory patterns.
globs: apps/api/**/*.spec.ts,apps/api/**/*.e2e-spec.ts
alwaysApply: false
---

# Backend Testing — NestJS + Jest

## Test Types and When to Use Each

| Type | What it tests | Mocks | Location |
|---|---|---|---|
| **Unit** | Single service/guard/pipe in isolation | Repository, external services | Next to source file: `*.service.spec.ts` |
| **Integration** | A module with real dependencies wired (in-memory DB) | HTTP layer | `test/integration/` |
| **E2E** | Full HTTP request → response through the real app | Nothing (or external services only) | `test/*.e2e-spec.ts` |

Write unit tests for all services. Write E2E tests for all API endpoints. Write integration tests when a flow spans multiple services and unit tests wouldn't catch the seams.

---

## Unit Tests — Services

### Module setup pattern

```ts
// modules/users/users.service.spec.ts
import { Test, type TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException, ConflictException } from '@nestjs/common';
import type { Repository } from 'typeorm';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { createUserFixture } from '@/test/fixtures/user.fixture';

// Typed mock factory — reuse across tests
function createMockRepository<T>(): jest.Mocked<Repository<T>> {
  return {
    find:       jest.fn(),
    findOne:    jest.fn(),
    findOneBy:  jest.fn(),
    create:     jest.fn(),
    save:       jest.fn(),
    update:     jest.fn(),
    delete:     jest.fn(),
  } as unknown as jest.Mocked<Repository<T>>;
}

describe('UsersService', () => {
  let service: UsersService;
  let repo: jest.Mocked<Repository<User>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useFactory: createMockRepository },
      ],
    }).compile();

    service = module.get(UsersService);
    repo    = module.get(getRepositoryToken(User));
  });

  // Reset mocks between tests
  afterEach(() => jest.clearAllMocks());

  // ─── findOneOrThrow ────────────────────────────────────────────────────────

  describe('findOneOrThrow', () => {
    it('returns the user when found', async () => {
      const user = createUserFixture();
      repo.findOneBy.mockResolvedValue(user);

      await expect(service.findOneOrThrow(user.id)).resolves.toEqual(user);
      expect(repo.findOneBy).toHaveBeenCalledWith({ id: user.id });
    });

    it('throws NotFoundException when user does not exist', async () => {
      repo.findOneBy.mockResolvedValue(null);

      await expect(service.findOneOrThrow('non-existent-id'))
        .rejects.toThrow(NotFoundException);
    });
  });

  // ─── create ───────────────────────────────────────────────────────────────

  describe('create', () => {
    it('hashes the password and saves the user', async () => {
      const dto    = { email: 'alice@example.com', name: 'Alice', password: 'secret' };
      const entity = createUserFixture(dto);
      repo.findOneBy.mockResolvedValue(null);     // email not taken
      repo.create.mockReturnValue(entity);
      repo.save.mockResolvedValue(entity);

      const result = await service.create(dto);

      expect(repo.save).toHaveBeenCalledTimes(1);
      expect(result.email).toBe(dto.email);
    });

    it('throws ConflictException when email is already taken', async () => {
      repo.findOneBy.mockResolvedValue(createUserFixture());

      await expect(service.create({
        email: 'taken@example.com',
        name: 'Bob',
        password: 'secret',
      })).rejects.toThrow(ConflictException);
    });
  });
});
```

---

## Test Fixtures

Never construct raw entity objects inline — drift causes silent failures when the entity changes.

```ts
// src/test/fixtures/user.fixture.ts
import type { User } from '@/modules/users/entities/user.entity';

let counter = 1;

export function createUserFixture(overrides: Partial<User> = {}): User {
  const n = counter++;
  return {
    id:        `uuid-${n}`,
    email:     `user-${n}@example.com`,
    name:      `User ${n}`,
    role:      'viewer',
    createdAt: new Date('2024-01-01'),
    ...overrides,
  } as User;
}
```

```ts
// Usage — only specify what matters for the test
const admin  = createUserFixture({ role: 'admin' });
const users  = Array.from({ length: 3 }, () => createUserFixture());
```

---

## Unit Tests — Guards and Pipes

```ts
// common/guards/jwt-auth.guard.spec.ts
import { JwtAuthGuard } from './jwt-auth.guard';
import { ExecutionContext, UnauthorizedException } from '@nestjs/common';

function createMockContext(token?: string): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({
        headers: { authorization: token ? `Bearer ${token}` : undefined },
      }),
    }),
  } as unknown as ExecutionContext;
}

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;

  beforeEach(() => {
    guard = new JwtAuthGuard(/* inject mock JwtService if needed */);
  });

  it('allows request with a valid token', async () => {
    const ctx = createMockContext('valid-token');
    await expect(guard.canActivate(ctx)).resolves.toBe(true);
  });

  it('throws UnauthorizedException when no token is present', async () => {
    const ctx = createMockContext();
    await expect(guard.canActivate(ctx)).rejects.toThrow(UnauthorizedException);
  });
});
```

---

## Integration Tests — Module Slice with In-Memory DB

```ts
// test/integration/users.integration.spec.ts
import { Test, type TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '@/modules/users/users.module';
import { UsersService } from '@/modules/users/users.service';
import { User } from '@/modules/users/entities/user.entity';

describe('UsersService (integration)', () => {
  let module: TestingModule;
  let service: UsersService;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type:        'sqlite',
          database:    ':memory:',
          entities:    [User],
          synchronize: true,   // auto-migrate in tests only
        }),
        UsersModule,
      ],
    }).compile();

    service = module.get(UsersService);
  });

  afterAll(() => module.close());

  it('creates and retrieves a user', async () => {
    const created = await service.create({
      email:    'alice@example.com',
      name:     'Alice',
      password: 'secret123',
    });

    const found = await service.findOneOrThrow(created.id);
    expect(found.email).toBe('alice@example.com');
  });
});
```

---

## E2E Tests — Full HTTP with Supertest

```ts
// test/users.e2e-spec.ts
import { Test, type TestingModule } from '@nestjs/testing';
import { type INestApplication, ValidationPipe, HttpStatus } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { GlobalExceptionFilter } from '../src/common/filters/http-exception.filter';
import { createUserFixture } from '../src/test/fixtures/user.fixture';

describe('Users API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    // Register the same global middleware as main.ts
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalFilters(new GlobalExceptionFilter());
    await app.init();
  });

  afterAll(() => app.close());

  // ─── GET /users ────────────────────────────────────────────────────────────

  describe('GET /users', () => {
    it('returns 200 with an array', async () => {
      await request(app.getHttpServer())
        .get('/users')
        .expect(HttpStatus.OK)
        .expect((res) => {
          expect(Array.isArray(res.body)).toBe(true);
        });
    });

    it('returns 401 when no auth token is provided', async () => {
      await request(app.getHttpServer())
        .get('/users')
        .expect(HttpStatus.UNAUTHORIZED);
    });
  });

  // ─── POST /users ───────────────────────────────────────────────────────────

  describe('POST /users', () => {
    it('creates a user and returns 201', async () => {
      await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${await getAdminToken(app)}`)
        .send({ email: 'new@example.com', name: 'New User', password: 'password123' })
        .expect(HttpStatus.CREATED)
        .expect((res) => {
          expect(res.body).toMatchObject({ email: 'new@example.com' });
          expect(res.body).not.toHaveProperty('password');  // never expose password
        });
    });

    it('returns 400 when email is missing', async () => {
      await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${await getAdminToken(app)}`)
        .send({ name: 'No Email' })
        .expect(HttpStatus.BAD_REQUEST);
    });

    it('returns 409 when email is already taken', async () => {
      const email = 'duplicate@example.com';
      const token = await getAdminToken(app);

      // First request — succeeds
      await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${token}`)
        .send({ email, name: 'First', password: 'password123' })
        .expect(HttpStatus.CREATED);

      // Second request — conflict
      await request(app.getHttpServer())
        .post('/users')
        .set('Authorization', `Bearer ${token}`)
        .send({ email, name: 'Second', password: 'password123' })
        .expect(HttpStatus.CONFLICT);
    });
  });
});
```

---

## Auth Token Helper

Create a reusable helper so E2E tests don't duplicate login logic.

```ts
// test/helpers/auth.helper.ts
import type { INestApplication } from '@nestjs/common';
import * as request from 'supertest';

const tokenCache = new Map<string, string>();

export async function getAdminToken(app: INestApplication): Promise<string> {
  if (tokenCache.has('admin')) return tokenCache.get('admin')!;

  const res = await request(app.getHttpServer())
    .post('/auth/login')
    .send({ email: process.env.TEST_ADMIN_EMAIL, password: process.env.TEST_ADMIN_PASSWORD });

  const token: string = res.body.accessToken;
  tokenCache.set('admin', token);
  return token;
}
```

---

## Environment — Test Config

```ts
// config/config.validation.ts
// Ensure a separate test DB is used; never run E2E against production
if (process.env.NODE_ENV === 'test') {
  process.env.DB_NAME = process.env.TEST_DB_NAME ?? 'app_test';
}
```

Add to `package.json`:

```json
{
  "scripts": {
    "test":      "jest --passWithNoTests",
    "test:e2e":  "jest --config jest-e2e.config.ts --runInBand",
    "test:cov":  "jest --coverage"
  }
}
```

`--runInBand` for E2E — tests share a DB and must not run in parallel.

---

## Rules

- **Mock only what crosses a boundary** — repositories, HTTP clients, message queues. Don't mock pure logic.
- **`jest.clearAllMocks()` in `afterEach`** — prevents mock call counts leaking between tests.
- **Use `HttpStatus` constants, not raw numbers** — `HttpStatus.NOT_FOUND` over `404`.
- **E2E tests assert the response body shape**, not just the status code.
- **Never assert on `password` fields in responses** — if it appears, that's a bug.
- **`--runInBand` for E2E** — parallel E2E tests on a shared DB produce flaky results.
- **Fixture factories for all entities** — no raw object literals in test files.
- **Mirror `main.ts` middleware in E2E setup** — `ValidationPipe`, `GlobalExceptionFilter`, etc. must be registered or tests won't match production behavior.

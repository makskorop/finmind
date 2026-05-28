---
name: testing-frontend
description: Frontend testing conventions — Vitest, React Testing Library, MSW, and test factory patterns.
globs: apps/web/**/*.test.ts,apps/web/**/*.test.tsx
alwaysApply: false
---

# Frontend Testing — Vitest + React Testing Library

## Stack

- **Vitest** — test runner and assertion library
- **React Testing Library (RTL)** — component rendering and queries
- **`@testing-library/user-event`** — realistic user interaction simulation
- **MSW (Mock Service Worker)** — API mocking at the network layer
- **`@testing-library/jest-dom`** — additional DOM matchers

---

## What to Test

Test **behavior from the user's perspective** — what they see, what they interact with, what changes as a result.

```
✅ Test                                ❌ Don't Test
─────────────────────────────────────  ───────────────────────────────────────
User sees a list of items              Component internal state value
Form shows error on invalid submit     Whether useState was called
Button is disabled while loading       Specific CSS classes applied
Successful submit shows success toast  Component re-render count
Error response shows error message     Internal helper functions
Navigation happens after action        Exact DOM structure / nesting
```

---

## Setup

```ts
// vitest.setup.ts
import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeAll, afterAll } from 'vitest';
import { server } from './src/test/msw/server';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => {
  server.resetHandlers();   // reset per-test overrides
  cleanup();                // unmount components
});
afterAll(() => server.close());
```

```ts
// vitest.config.ts
export default defineConfig({
  test: {
    environment: 'jsdom',
    setupFiles:  ['./vitest.setup.ts'],
    globals:     true,
  },
});
```

---

## Test Render Wrapper

Every test that uses React Query, Router, or Context needs providers. Create a single reusable wrapper.

```tsx
// src/test/render.tsx
import { render, type RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

function createTestQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,       // ✅ Fail fast in tests — no retry delays
        gcTime: Infinity,   // ✅ Don't GC during a test
      },
    },
  });
}

interface TestWrapperProps {
  children: React.ReactNode;
  initialEntries?: string[];
}

function TestWrapper({ children, initialEntries = ['/'] }: TestWrapperProps) {
  const queryClient = createTestQueryClient();
  return (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        {children}
      </MemoryRouter>
    </QueryClientProvider>
  );
}

function renderWithProviders(
  ui: React.ReactElement,
  options?: Omit<RenderOptions, 'wrapper'> & { initialEntries?: string[] },
) {
  const { initialEntries, ...renderOptions } = options ?? {};
  return render(ui, {
    wrapper: ({ children }) => (
      <TestWrapper initialEntries={initialEntries}>{children}</TestWrapper>
    ),
    ...renderOptions,
  });
}

export { renderWithProviders as render };
export { screen, waitFor, within, fireEvent } from '@testing-library/react';
export { userEvent } from '@testing-library/user-event';
```

Import from `@/test/render` everywhere — never import directly from `@testing-library/react` in test files.

---

## MSW Setup

```ts
// src/test/msw/server.ts
import { setupServer } from 'msw/node';
import { handlers } from './handlers';

export const server = setupServer(...handlers);
```

```ts
// src/test/msw/handlers.ts
import { http, HttpResponse } from 'msw';
import type { UserDto } from '@repo/shared';

export const handlers = [
  http.get('/api/users', () =>
    HttpResponse.json<UserDto[]>([
      { id: '1', name: 'Alice', email: 'alice@example.com', role: 'admin' },
      { id: '2', name: 'Bob',   email: 'bob@example.com',   role: 'viewer' },
    ]),
  ),

  http.get('/api/users/:id', ({ params }) =>
    HttpResponse.json<UserDto>({
      id: params.id as string,
      name: 'Alice',
      email: 'alice@example.com',
      role: 'admin',
    }),
  ),

  http.post('/api/users', async ({ request }) => {
    const body = await request.json() as UserDto;
    return HttpResponse.json<UserDto>({ id: '3', ...body }, { status: 201 });
  }),
];
```

### Per-test handler overrides

```ts
it('shows error when server fails', async () => {
  server.use(
    http.get('/api/users', () =>
      HttpResponse.json({ statusCode: 500, message: 'Server error' }, { status: 500 }),
    ),
  );

  render(<UserList page={1} />);
  expect(await screen.findByText(/server error/i)).toBeInTheDocument();
});
```

---

## Component Tests

```tsx
// features/users/components/user-list.test.tsx
import { render, screen, waitFor } from '@/test/render';
import { UserList } from './user-list';

describe('UserList', () => {
  it('renders users fetched from the API', async () => {
    render(<UserList page={1} />);

    // ✅ findBy* — async query, waits for element to appear
    expect(await screen.findByText('Alice')).toBeInTheDocument();
    expect(await screen.findByText('Bob')).toBeInTheDocument();
  });

  it('shows a loading spinner while fetching', () => {
    render(<UserList page={1} />);
    // ✅ getBy* — synchronous, element must be present now
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('shows an error message when the request fails', async () => {
    server.use(
      http.get('/api/users', () =>
        HttpResponse.json({ statusCode: 500, message: 'Server error' }, { status: 500 }),
      ),
    );

    render(<UserList page={1} />);
    expect(await screen.findByRole('alert')).toHaveTextContent(/server error/i);
  });
});
```

---

## Form Tests

```tsx
// features/auth/components/login-form.test.tsx
import { render, screen, userEvent } from '@/test/render';
import { LoginForm } from './login-form';

describe('LoginForm', () => {
  it('submits with valid credentials', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    // Assert the result from the MSW handler — e.g. redirect or success toast
    expect(await screen.findByText(/welcome/i)).toBeInTheDocument();
  });

  it('shows validation errors on empty submit', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText(/email is required/i)).toBeInTheDocument();
    expect(await screen.findByText(/password is required/i)).toBeInTheDocument();
  });

  it('disables the button while submitting', async () => {
    const user = userEvent.setup();
    render(<LoginForm />);

    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(screen.getByRole('button', { name: /log in/i })).toBeDisabled();
  });
});
```

---

## Hook Tests

```ts
// hooks/use-debounce.test.ts
import { renderHook, act } from '@testing-library/react';
import { vi } from 'vitest';
import { useDebounce } from './use-debounce';

describe('useDebounce', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('returns the initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('hello', 300));
    expect(result.current).toBe('hello');
  });

  it('debounces value updates', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebounce(value, 300),
      { initialProps: { value: 'hello' } },
    );

    rerender({ value: 'world' });
    expect(result.current).toBe('hello');   // not yet updated

    act(() => vi.advanceTimersByTime(300));
    expect(result.current).toBe('world');   // now updated
  });
});
```

For hooks that use React Query, wrap with the `TestWrapper` via `renderHook`'s `wrapper` option.

---

## Query Selectors — Priority Order

Always use the most semantic query. RTL's priority:

```
1. getByRole          ← best: queries by accessibility role
2. getByLabelText     ← for form inputs
3. getByPlaceholderText
4. getByText          ← for non-interactive text content
5. getByDisplayValue  ← for select/input current value
6. getByAltText       ← for images
7. getByTitle
8. getByTestId        ← last resort only; add data-testid sparingly
```

```tsx
// ✅ — queries what a user would use (role + name)
screen.getByRole('button', { name: /submit/i })
screen.getByRole('textbox', { name: /email/i })
screen.getByRole('dialog', { name: /confirm delete/i })

// ❌ — queries implementation details
screen.getByClassName('submit-btn')
container.querySelector('.form input[type="email"]')
```

---

## Async Queries

```tsx
// findBy* — async, retries until timeout (default 1000 ms)
await screen.findByText('Alice')              // ✅ For data that loads async

// waitFor — retry an assertion until it passes
await waitFor(() => {
  expect(screen.getByRole('alert')).toHaveTextContent('Saved');
});

// queryBy* — returns null if not found (use for "should not exist" checks)
expect(screen.queryByText('Error')).not.toBeInTheDocument();

// ❌ Never mix await + getBy — getBy throws synchronously before the await resolves
await screen.getByText('Alice')
```

---

## Test Data Factories

Never construct data inline with `{ id: '1', name: 'Alice', ... }` scattered across tests. Use factory functions.

```ts
// src/test/factories/user.factory.ts
import type { UserDto } from '@repo/shared';

let idCounter = 1;

export function createUser(overrides: Partial<UserDto> = {}): UserDto {
  return {
    id:    String(idCounter++),
    name:  'Alice',
    email: `alice-${idCounter}@example.com`,
    role:  'viewer',
    ...overrides,
  };
}
```

```ts
// In tests
const adminUser  = createUser({ role: 'admin' });
const guestUser  = createUser({ name: 'Bob', role: 'viewer' });
const userList   = Array.from({ length: 5 }, () => createUser());
```

---

## Rules

- **Import from `@/test/render`**, not `@testing-library/react` — providers are included.
- **`userEvent.setup()`** before each test that simulates interactions — not the old `userEvent` singleton.
- **`findBy*` for async content**, `getBy*` for synchronous content, `queryBy*` for "should not exist".
- **MSW for all API mocking** — never `vi.mock` the axios/fetch layer.
- **No `waitFor(sleep)` patterns** — if you need arbitrary delays, use fake timers.
- **Deterministic test data** — use factories, never `Math.random()` or `Date.now()`.
- **One behavior per `it` block** — if you need 3 assertions, they should all be about the same user action.
- **`aria-label` or visible labels on interactive elements** — if RTL can't find it by role + name, the component likely has an accessibility gap.

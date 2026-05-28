---
name: react-query
description: React Query (TanStack Query) conventions — query keys, query/mutation structure, error handling, and caching patterns.
globs: apps/web/**/*.ts,apps/web/**/*.tsx
alwaysApply: false
---

# React Query Conventions

## Guiding Principle

React Query owns all server state. **Do not copy server data into Zustand or `useState`** — query the cache directly. See `state-management.md` for the boundary between React Query and Zustand.

---

## File Structure

All queries and mutations live in `api/` files co-located with their feature.

```
features/
└── users/
    └── api/
        └── users.queries.ts    # useUsersQuery, useUserQuery, useCreateUserMutation, …
```

One file per feature. Group queries and mutations together in the same file.

---

## Query Key Factory

Define query keys as a typed factory object. Never write inline string arrays — they drift and cause stale-cache bugs.

```ts
// features/users/api/users.queries.ts

export const userKeys = {
  all:    ()           => ['users']               as const,
  lists:  ()           => [...userKeys.all(), 'list'] as const,
  list:   (f: Filters) => [...userKeys.lists(), f]    as const,
  detail: (id: string) => [...userKeys.all(), id]     as const,
} as const;

// Usage
queryClient.invalidateQueries({ queryKey: userKeys.lists() });
queryClient.setQueryData(userKeys.detail(id), updatedUser);
```

The hierarchy (`all → lists → list(filters) → detail(id)`) lets you invalidate at any granularity:
- `userKeys.all()` — invalidate everything users-related
- `userKeys.lists()` — invalidate all list queries, leave detail caches intact
- `userKeys.detail(id)` — invalidate one specific user

---

## Query Definitions

```ts
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { UserDto, PaginatedResponse } from '@repo/shared';

interface UserListFilters {
  page: number;
  search?: string;
}

// ✅ Explicit return type on the hook
export function useUsersQuery(filters: UserListFilters) {
  return useQuery({
    queryKey: userKeys.list(filters),
    queryFn:  () => apiClient.get<PaginatedResponse<UserDto>>('/users', { params: filters }),
    staleTime: 30_000,   // 30 s — list pages go stale quickly
  });
}

export function useUserQuery(id: string) {
  return useQuery({
    queryKey: userKeys.detail(id),
    queryFn:  () => apiClient.get<UserDto>(`/users/${id}`),
    enabled:  Boolean(id),   // ✅ Guard against empty id
    staleTime: 60_000,
  });
}
```

### `staleTime` guidelines

| Data type | staleTime |
|---|---|
| User-facing list / search results | `30_000` (30 s) |
| Entity detail | `60_000` (1 min) |
| Reference data (roles, config) | `300_000` (5 min) |
| Realtime / polling data | `0` |

Never rely on the default `staleTime: 0` for anything that doesn't need real-time freshness — it causes unnecessary refetches on every focus.

---

## Mutation Definitions

```ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreateUserDto, UserDto } from '@repo/shared';

export function useCreateUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: CreateUserDto) =>
      apiClient.post<UserDto>('/users', dto),

    onSuccess: () => {
      // Invalidate the list so it refetches — don't try to update it manually
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}

export function useUpdateUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: Partial<UserDto> }) =>
      apiClient.patch<UserDto>(`/users/${id}`, dto),

    onSuccess: (updatedUser) => {
      // Update the detail cache immediately — no refetch needed
      queryClient.setQueryData(userKeys.detail(updatedUser.id), updatedUser);
      // Invalidate lists since order/content may have changed
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}

export function useDeleteUserMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/users/${id}`),

    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: userKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: userKeys.lists() });
    },
  });
}
```

### Cache update strategy

| Mutation | Cache action |
|---|---|
| Create | `invalidateQueries` on the list |
| Update | `setQueryData` on the detail + `invalidateQueries` on lists |
| Delete | `removeQueries` on the detail + `invalidateQueries` on lists |
| Bulk action | `invalidateQueries` on the whole entity key |

Avoid optimistic updates unless the UX explicitly requires them — they add complexity and rollback logic.

---

## Using Queries in Components

```tsx
// features/users/components/user-list.tsx
import { useUsersQuery } from '../api/users.queries';

export function UserList({ page }: { page: number }) {
  const { data, isPending, isError, error } = useUsersQuery({ page });

  if (isPending) return <Spinner />;
  if (isError)   return <ErrorMessage message={error.message} />;

  return (
    <ul>
      {data.items.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

### State checks — use `isPending`, not `isLoading`

```tsx
// ✅ isPending — true on first load AND when no cached data exists
if (isPending) return <Spinner />;

// ❌ isLoading — deprecated alias for isPending in v5; avoid
if (isLoading) return <Spinner />;
```

### Never destructure `data` before the guard

```tsx
// ❌ — data is undefined when isPending; this will throw
const { data: { items } } = useUsersQuery({ page });

// ✅ — guard first
const { data, isPending } = useUsersQuery({ page });
if (isPending) return <Spinner />;
const { items } = data;
```

---

## Using Mutations in Components

```tsx
// features/users/components/create-user-form.tsx
import { useCreateUserMutation } from '../api/users.queries';

export function CreateUserForm() {
  const mutation = useCreateUserMutation();

  function handleSubmit(data: CreateUserDto): void {
    mutation.mutate(data, {
      onError: (err) => {
        // Map API field errors to form — see react-forms.md
        toast.error(err.message);
      },
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? 'Creating…' : 'Create User'}
      </Button>
    </form>
  );
}
```

---

## QueryClient Configuration

Set sensible global defaults in the root provider.

```ts
// app/providers.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime:          60_000,   // 1 min global default
      retry:              1,        // retry once on failure
      refetchOnWindowFocus: true,   // refetch when tab regains focus
    },
    mutations: {
      retry: 0,   // never retry mutations automatically
    },
  },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
```

---

## Prefetching

Prefetch data in route loaders (TanStack Router) or `useEffect` for anticipated navigation.

```ts
// Prefetch on hover — optimistic UX
function UserCard({ id }: { id: string }) {
  const queryClient = useQueryClient();

  function handleMouseEnter(): void {
    queryClient.prefetchQuery({
      queryKey: userKeys.detail(id),
      queryFn:  () => apiClient.get<UserDto>(`/users/${id}`),
      staleTime: 60_000,
    });
  }

  return <div onMouseEnter={handleMouseEnter}>...</div>;
}
```

---

## Rules

- **Query key factory for every entity** — no inline `['users', id]` string arrays.
- **`enabled` guard** on queries with dynamic IDs — `enabled: Boolean(id)`.
- **Never store `data` in `useState`** — pass it down as props or read from the cache directly.
- **Invalidate, don't refetch manually** — call `invalidateQueries`, not `refetch()`.
- **`retry: 0` on mutations** — automatic mutation retry causes duplicate side effects (double POST).
- **One query file per feature** — don't scatter `useQuery` calls across component files.
- **Export only the hook** — `queryFn` functions are private implementation details, not exported.

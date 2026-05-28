---
name: state-management
description: Client state management with Zustand — slice pattern, TypeScript, and integration with React Query.
globs: apps/web/**/*.ts,apps/web/**/*.tsx
alwaysApply: false
---

# State Management — Zustand

## When to Use What

| Data | Tool |
|---|---|
| Server data (users, posts, remote state) | **React Query** — see `react-query-conventions.md` |
| Global UI state (sidebar open, theme, auth session) | **Zustand** |
| Local component state | **`useState` / `useReducer`** |
| Form state | **react-hook-form** — see `react-forms.md` |

**Do not put server data into Zustand.** React Query is the cache for remote data. Zustand holds client-side UI state only.

---

## File Structure

Feature-scoped stores live next to the feature. Global stores live at the top level.

```
apps/web/src/
├── store/
│   └── ui.store.ts          # Global UI state (sidebar, theme, notifications)
│
└── features/
    └── auth/
        └── store/
            └── auth.store.ts  # Auth session (tokens, current user identity)
```

One concern per store file. Do not create a monolithic global store.

---

## Store Definition Pattern

```ts
// store/ui.store.ts
import { create } from 'zustand';

interface UiState {
  // State
  isSidebarOpen: boolean;
  theme: 'light' | 'dark' | 'system';

  // Actions — grouped under an `actions` key
  actions: {
    toggleSidebar: () => void;
    setSidebarOpen: (open: boolean) => void;
    setTheme: (theme: UiState['theme']) => void;
  };
}

export const useUiStore = create<UiState>((set) => ({
  isSidebarOpen: true,
  theme: 'system',

  actions: {
    toggleSidebar: () =>
      set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
    setSidebarOpen: (open) => set({ isSidebarOpen: open }),
    setTheme: (theme) => set({ theme }),
  },
}));
```

---

## Consuming the Store

### Select only what you need — avoid full store subscriptions

```tsx
// ✅ — component only re-renders when isSidebarOpen changes
export function Sidebar() {
  const isOpen = useUiStore((state) => state.isSidebarOpen);
  return <aside className={cn('...', !isOpen && 'hidden')} />;
}

// ❌ — component re-renders on every store update
export function Sidebar() {
  const store = useUiStore();
  return <aside className={cn('...', !store.isSidebarOpen && 'hidden')} />;
}
```

### Actions selector — stable reference, never causes re-renders

```tsx
// ✅ — actions object is stable; this selector never triggers a re-render
export function SidebarToggle() {
  const { toggleSidebar } = useUiStore((state) => state.actions);
  return <button onClick={toggleSidebar}>Toggle</button>;
}
```

### Create selector hooks for repeated patterns

```ts
// store/ui.store.ts — co-locate selector hooks
export const useIsSidebarOpen = () =>
  useUiStore((state) => state.isSidebarOpen);

export const useUiActions = () =>
  useUiStore((state) => state.actions);
```

```tsx
// Usage — clean, no inline selectors
import { useIsSidebarOpen, useUiActions } from '@/store/ui.store';

export function NavBar() {
  const isOpen = useIsSidebarOpen();
  const { toggleSidebar } = useUiActions();
  ...
}
```

---

## Auth Store Example

```ts
// features/auth/store/auth.store.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  accessToken: string | null;
  actions: {
    setAccessToken: (token: string) => void;
    clearAuth: () => void;
  };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      actions: {
        setAccessToken: (token) => set({ accessToken: token }),
        clearAuth: () => set({ accessToken: null }),
      },
    }),
    {
      name: 'auth-storage',
      // Persist only the token, not the actions object
      partialize: (state) => ({ accessToken: state.accessToken }),
    },
  ),
);

export const useAccessToken = () =>
  useAuthStore((state) => state.accessToken);

export const useAuthActions = () =>
  useAuthStore((state) => state.actions);
```

---

## Integration with React Query

Zustand and React Query work side-by-side. A common pattern is using the token from Zustand in the React Query `queryFn`:

```ts
// lib/api-client.ts
import axios from 'axios';
import { useAuthStore } from '@/features/auth/store/auth.store';

export const apiClient = axios.create({ baseURL: '/api' });

apiClient.interceptors.request.use((config) => {
  // Read from Zustand store (outside React — use `getState()`)
  const token = useAuthStore.getState().accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().actions.clearAuth();
    }
    return Promise.reject(err.response?.data ?? { statusCode: 500, message: 'Unknown error' });
  },
);
```

---

## Rules

- **State and actions in the same `create` call** — don't split into multiple `create` calls for one concern.
- **Actions under an `actions` key** — keeps state and actions visually separated; the `actions` selector is always stable.
- **No `async` in store actions** — async work belongs in React Query mutations. Store actions are synchronous state updates.
- **Selector hooks co-located with the store** — define `useXxx` selectors in the same file as the store.
- **`getState()` for outside-React access** — use `useXxxStore.getState()` in interceptors, utilities, and non-React code.
- **`persist` only what survives a refresh** — usually just tokens; never persist derived or ephemeral UI state.

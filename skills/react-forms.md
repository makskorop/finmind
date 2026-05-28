---
name: react-forms
description: Form conventions — react-hook-form with Zod validation, shared schemas, and API error integration.
globs: apps/web/**/*.tsx,apps/web/**/*.ts,packages/shared-types/**/*.ts
alwaysApply: false
---

# Form Conventions — react-hook-form + Zod

## Stack

- **`react-hook-form`** — form state, submission, field registration
- **`zod`** — schema definition and validation
- **`@hookform/resolvers/zod`** — connects the two
- **Shared schemas** — validation rules defined once in `packages/shared-types`, used on both frontend and backend

---

## Shared Schema in `packages/shared-types`

Define Zod schemas in the shared package so the same validation runs on frontend (client-side) and backend (via DTO).

```ts
// packages/shared-types/src/schemas/user.schema.ts
import { z } from 'zod';

export const createUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export type CreateUserFormData = z.infer<typeof createUserSchema>;
```

```ts
// packages/shared-types/src/index.ts
export { createUserSchema } from './schemas/user.schema';
export type { CreateUserFormData } from './schemas/user.schema';
```

---

## Form Component Structure

```tsx
// features/users/components/create-user-form.tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createUserSchema, type CreateUserFormData } from '@repo/shared';
import { useCreateUserMutation } from '../api/users.queries';
import { Button } from '@/components/ui/button/button';
import { Input } from '@/components/ui/input/input';
import { FormField } from '@/components/ui/form/form-field';

export function CreateUserForm() {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserFormData>({
    resolver: zodResolver(createUserSchema),
  });

  const mutation = useCreateUserMutation();

  function onSubmit(data: CreateUserFormData): void {
    mutation.mutate(data, {
      onError: (err) => {
        // Map API field errors back to form fields
        if (err.errors) {
          Object.entries(err.errors).forEach(([field, messages]) => {
            setError(field as keyof CreateUserFormData, {
              message: messages[0],
            });
          });
        }
      },
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <FormField label="Email" error={errors.email?.message}>
        <Input type="email" {...register('email')} />
      </FormField>

      <FormField label="Name" error={errors.name?.message}>
        <Input {...register('name')} />
      </FormField>

      <FormField label="Password" error={errors.password?.message}>
        <Input type="password" {...register('password')} />
      </FormField>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Creating...' : 'Create User'}
      </Button>
    </form>
  );
}
```

---

## `FormField` Wrapper Component

Build a reusable `FormField` that wraps label + input + error message.

```tsx
// components/ui/form/form-field.tsx
interface FormFieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
  required?: boolean;
}

export function FormField({ label, error, children, required }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive ml-1" aria-hidden>*</span>}
      </label>
      {children}
      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
```

---

## Backend — Reuse Schema for DTO Validation

```ts
// apps/api/src/modules/users/dto/create-user.dto.ts
// Option A: use class-validator (NestJS default)
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(2)
  name: string;

  @IsString()
  @MinLength(8)
  password: string;
}
```

```ts
// Option B: use zod-to-openapi or nestjs-zod to reuse the shared Zod schema directly
// See https://github.com/anatine/zod-plugins for @anatine/zod-nestjs
import { createZodDto } from '@anatine/zod-nestjs';
import { createUserSchema } from '@repo/shared';

export class CreateUserDto extends createZodDto(createUserSchema) {}
```

---

## Schema Composition Patterns

```ts
// packages/shared-types/src/schemas/user.schema.ts

export const updateUserSchema = createUserSchema
  .omit({ password: true })
  .partial();

export type UpdateUserFormData = z.infer<typeof updateUserSchema>;

// For password change — separate schema with confirmation field
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Required'),
    newPassword: z.string().min(8, 'At least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
```

---

## Controlled Inputs with Radix / Custom Components

When using a Radix-based component that isn't a native `<input>`, use `Controller`:

```tsx
import { Controller } from 'react-hook-form';
import { Select } from '@/components/ui/select/select';

<Controller
  name="role"
  control={control}
  render={({ field }) => (
    <FormField label="Role" error={errors.role?.message}>
      <Select value={field.value} onValueChange={field.onChange}>
        <Select.Option value={USER_ROLES.ADMIN}>Admin</Select.Option>
        <Select.Option value={USER_ROLES.VIEWER}>Viewer</Select.Option>
      </Select>
    </FormField>
  )}
/>
```

---

## Rules

- **Never validate manually** — rely on Zod + `zodResolver`; don't write `if (!email.includes('@'))`.
- **Define schemas in `packages/shared-types`** when the same rules apply on both frontend and backend.
- **Use `noValidate`** on the `<form>` element — disables native browser validation that conflicts with Zod messages.
- **Map API errors to fields** via `setError` in `onError` — see `error-handling.md`.
- **Separate schemas per form** — don't reuse a single giant schema; compose with `.pick()`, `.omit()`, `.partial()`.
- **Type form data from `z.infer`** — don't write a separate interface that mirrors the schema.

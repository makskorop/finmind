import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import type { AuthErrorPayload } from '@finmind/shared-types';
import { isAxiosError } from 'axios';
import { AuthLayout } from '@/components/layout/auth-layout';
import { Button } from '@/components/ui/button/button';
import { FormField } from '@/components/ui/form/form-field';
import { Input } from '@/components/ui/input/input';
import { useAuth } from '@/features/auth/use-auth';
import { getPostAuthPath } from '@/features/auth/auth.utils';
import {
  signUpSchema,
  type SignUpFormValues,
} from '@/types/forms/auth.form';

function getErrorMessage(error: unknown): string {
  if (isAxiosError(error)) {
    const payload = error.response?.data as AuthErrorPayload | { message?: string | string[] };
    if (payload && typeof payload === 'object' && 'message' in payload) {
      const message = payload.message;
      if (Array.isArray(message)) {
        return message.join(', ');
      }
      if (typeof message === 'string') {
        return message;
      }
    }
  }

  return 'Unable to create account. Please try again.';
}

export function SignUpPage() {
  const navigate = useNavigate();
  const { signUp } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      fullName: '',
      email: '',
      password: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);

    try {
      const session = await signUp(values);
      navigate(getPostAuthPath(session.user), { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  });

  return (
    <AuthLayout>
      <h1 className="text-2xl font-semibold text-slate-900">Sign up</h1>
      <p className="mt-2 text-sm text-slate-500">Create your FinMind account.</p>

      <form className="mt-6 flex flex-col gap-4" onSubmit={onSubmit} noValidate>
        <FormField label="Full name" htmlFor="fullName" error={errors.fullName?.message}>
          <Input id="fullName" type="text" autoComplete="name" {...register('fullName')} />
        </FormField>

        <FormField label="Email" htmlFor="email" error={errors.email?.message}>
          <Input id="email" type="email" autoComplete="email" {...register('email')} />
        </FormField>

        <FormField label="Password" htmlFor="password" error={errors.password?.message}>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            {...register('password')}
          />
        </FormField>

        {formError && (
          <p className="text-sm text-red-500" role="alert">
            {formError}
          </p>
        )}

        <Button type="submit" className="mt-2 w-full" disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Sign up'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/sign-in" className="font-medium text-blue-600 hover:text-blue-700">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}

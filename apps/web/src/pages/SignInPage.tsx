import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import type { AuthErrorPayload } from '@finmind/shared-types';
import { isAxiosError } from 'axios';
import { useAuth } from '../auth/AuthContext';
import { getPostAuthPath } from '../auth/auth.utils';
import {
  signInSchema,
  type SignInFormValues,
} from '../types/forms/auth.form';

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

  return 'Unable to sign in. Please try again.';
}

export function SignInPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);

    try {
      const session = await signIn(values);
      navigate(getPostAuthPath(session.user), { replace: true });
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  });

  return (
    <section className="auth-shell">
      <div className="auth-card">
        <h1>Sign in</h1>
        <p>Welcome back to FinMind.</p>

        <form className="auth-form" onSubmit={onSubmit}>
          <div className="auth-field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" {...register('email')} />
            {errors.email && <p className="auth-error">{errors.email.message}</p>}
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              {...register('password')}
            />
            {errors.password && <p className="auth-error">{errors.password.message}</p>}
          </div>

          {formError && <p className="auth-error">{formError}</p>}

          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="auth-footer">
          New to FinMind? <Link to="/sign-up">Create an account</Link>
        </p>
      </div>
    </section>
  );
}

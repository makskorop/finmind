import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import type { AuthErrorPayload } from '@finmind/shared-types';
import { isAxiosError } from 'axios';
import { useAuth } from '../auth/AuthContext';
import { getPostAuthPath } from '../auth/auth.utils';
import {
  signUpSchema,
  type SignUpFormValues,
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
    <section className="auth-shell">
      <div className="auth-card">
        <h1>Sign up</h1>
        <p>Create your FinMind account.</p>

        <form className="auth-form" onSubmit={onSubmit}>
          <div className="auth-field">
            <label htmlFor="fullName">Full name</label>
            <input id="fullName" type="text" autoComplete="name" {...register('fullName')} />
            {errors.fullName && <p className="auth-error">{errors.fullName.message}</p>}
          </div>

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
              autoComplete="new-password"
              {...register('password')}
            />
            {errors.password && <p className="auth-error">{errors.password.message}</p>}
          </div>

          {formError && <p className="auth-error">{formError}</p>}

          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account...' : 'Sign up'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/sign-in">Sign in</Link>
        </p>
      </div>
    </section>
  );
}

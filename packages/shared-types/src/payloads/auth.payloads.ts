import type { UserPublic } from '../models/user.model';

/** Registration / sign-up body (wire format). */
export interface SignUpDto {
  email: string;
  password: string;
  fullName: string;
}

/** Sign-in body (wire format). */
export interface SignInDto {
  email: string;
  password: string;
}

/**
 * Successful auth response. Refresh token is only sent via HttpOnly cookie — never in JSON.
 */
export interface AuthResponseDto {
  accessToken: string;
  user: UserPublic;
}

/** Optional structured error body for auth routes (Nest may also send `message`). */
export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'EMAIL_TAKEN'
  | 'SESSION_EXPIRED'
  | 'INVALID_REFRESH'
  | 'UNAUTHORIZED';

export interface AuthErrorPayload {
  code: AuthErrorCode;
  message: string;
}

/** @deprecated Use `SignUpDto` */
export type RegisterPayload = SignUpDto;

/** @deprecated Use `SignInDto` */
export type LoginPayload = SignInDto;

import { createContext } from 'react';
import type { AuthResponseDto, SignInDto, SignUpDto, UserPublic } from '@finmind/shared-types';

export interface AuthContextValue {
  accessToken: string | null;
  user: UserPublic | null;
  isBootstrapping: boolean;
  isAuthenticated: boolean;
  signIn: (dto: SignInDto) => Promise<AuthResponseDto>;
  signUp: (dto: SignUpDto) => Promise<AuthResponseDto>;
  logout: () => Promise<void>;
  setUser: (user: UserPublic | null) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

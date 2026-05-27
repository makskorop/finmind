import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useNavigate } from 'react-router-dom';
import type { AuthResponseDto, SignInDto, SignUpDto, UserPublic } from '@finmind/shared-types';
import {
  apiClient,
  bootstrapSession,
  configureApiClient,
} from '../lib/api-client';

interface AuthContextValue {
  accessToken: string | null;
  user: UserPublic | null;
  isBootstrapping: boolean;
  isAuthenticated: boolean;
  signIn: (dto: SignInDto) => Promise<AuthResponseDto>;
  signUp: (dto: SignUpDto) => Promise<AuthResponseDto>;
  logout: () => Promise<void>;
  setUser: (user: UserPublic | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [accessToken, setAccessTokenState] = useState<string | null>(null);
  const [user, setUser] = useState<UserPublic | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const accessTokenRef = useRef<string | null>(null);

  const setAccessToken = useCallback((token: string | null) => {
    accessTokenRef.current = token;
    setAccessTokenState(token);
  }, []);

  const handleAuthFailure = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    navigate('/sign-in', { replace: true });
  }, [navigate, setAccessToken]);

  useEffect(() => {
    configureApiClient({
      getAccessToken: () => accessTokenRef.current,
      setAccessToken,
      setUserFromAuth: setUser,
      onAuthFailure: handleAuthFailure,
    });
  }, [handleAuthFailure, setAccessToken]);

  useEffect(() => {
    let cancelled = false;

    async function initSession() {
      const session = await bootstrapSession();
      if (cancelled) {
        return;
      }

      if (session) {
        setAccessToken(session.accessToken);
        setUser(session.user);
      }

      setIsBootstrapping(false);
    }

    void initSession();

    return () => {
      cancelled = true;
    };
  }, [setAccessToken]);

  const signIn = useCallback(async (dto: SignInDto) => {
    const response = await apiClient.post<AuthResponseDto>('/auth/sign-in', dto);
    setAccessToken(response.data.accessToken);
    setUser(response.data.user);
    return response.data;
  }, [setAccessToken]);

  const signUp = useCallback(async (dto: SignUpDto) => {
    const response = await apiClient.post<AuthResponseDto>('/auth/sign-up', dto);
    setAccessToken(response.data.accessToken);
    setUser(response.data.user);
    return response.data;
  }, [setAccessToken]);

  const logout = useCallback(async () => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      setAccessToken(null);
      setUser(null);
      navigate('/sign-in', { replace: true });
    }
  }, [navigate, setAccessToken]);

  const value = useMemo<AuthContextValue>(
    () => ({
      accessToken,
      user,
      isBootstrapping,
      isAuthenticated: Boolean(accessToken && user),
      signIn,
      signUp,
      logout,
      setUser,
    }),
    [accessToken, user, isBootstrapping, signIn, signUp, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

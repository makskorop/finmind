import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { AuthResponseDto } from '@finmind/shared-types';
import { API_BASE_URL } from './api-config';

type AuthFailureHandler = () => void;

let getAccessToken: () => string | null = () => null;
let setAccessToken: (token: string | null) => void = () => {};
let setUserFromAuth: (user: AuthResponseDto['user'] | null) => void = () => {};
let onAuthFailure: AuthFailureHandler = () => {};

let refreshPromise: Promise<string> | null = null;

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export function configureApiClient(options: {
  getAccessToken: () => string | null;
  setAccessToken: (token: string | null) => void;
  setUserFromAuth: (user: AuthResponseDto['user'] | null) => void;
  onAuthFailure: AuthFailureHandler;
}) {
  getAccessToken = options.getAccessToken;
  setAccessToken = options.setAccessToken;
  setUserFromAuth = options.setUserFromAuth;
  onAuthFailure = options.onAuthFailure;
}

function isAuthRoute(url: string | undefined): boolean {
  if (!url) {
    return false;
  }

  return (
    url.includes('/auth/sign-in') ||
    url.includes('/auth/sign-up') ||
    url.includes('/auth/refresh')
  );
}

async function refreshAccessToken(): Promise<string> {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post<AuthResponseDto>('/auth/refresh')
      .then((response) => {
        setAccessToken(response.data.accessToken);
        setUserFromAuth(response.data.user);
        return response.data.accessToken;
      })
      .catch((error: AxiosError) => {
        setAccessToken(null);
        setUserFromAuth(null);
        onAuthFailure();
        throw error;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthRoute(originalRequest.url)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      const token = await refreshAccessToken();
      originalRequest.headers.Authorization = `Bearer ${token}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      return Promise.reject(refreshError);
    }
  },
);

export async function bootstrapSession(): Promise<AuthResponseDto | null> {
  try {
    const response = await refreshClient.post<AuthResponseDto>('/auth/refresh');
    return response.data;
  } catch {
    return null;
  }
}

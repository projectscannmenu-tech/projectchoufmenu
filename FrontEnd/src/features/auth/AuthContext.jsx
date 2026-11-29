import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { apiRequest, ApiError } from '../../services/apiClient.js';
import {
  clearAccessToken,
  clearDemoUser,
  getAccessToken,
  saveAccessToken,
} from './authStorage.js';

const AuthContext = createContext(null);
const frontendRoles = {
  Manager: 'manager',
  Waiter: 'server',
  Admin: 'admin',
};

function normalizeUser(user) {
  if (!user || typeof user.fullName !== 'string' || typeof user.email !== 'string') {
    throw new ApiError('The API returned an invalid account.');
  }
  const role = frontendRoles[user.role];
  if (!role) throw new ApiError('This account has an unsupported role.');

  return {
    id: user.id ?? user._id,
    name: user.fullName,
    fullName: user.fullName,
    email: user.email,
    role,
    status: user.status,
    establishmentId: typeof user.establishmentId === 'string'
      ? user.establishmentId
      : user.establishmentId?.id ?? user.establishmentId?._id ?? '',
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(getAccessToken()));
  const [sessionError, setSessionError] = useState(null);

  useEffect(() => {
    clearDemoUser();
    const token = getAccessToken();
    if (!token) {
      setIsLoading(false);
      return undefined;
    }

    let active = true;
    apiRequest('/auth/me', { token })
      .then(({ data }) => {
        if (active) setUser(normalizeUser(data));
      })
      .catch((error) => {
        if (!active) return;
        if (error.status === 401) {
          clearAccessToken();
        } else {
          setSessionError(error);
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(() => ({
    user,
    isLoading,
    sessionError,
    async login(email, password, rememberMe) {
      setSessionError(null);
      const { data } = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      if (typeof data?.accessToken !== 'string' || !data.user) {
        throw new ApiError('The API returned an incomplete login response.');
      }

      const authenticatedUser = normalizeUser(data.user);
      saveAccessToken(data.accessToken, rememberMe);
      setUser(authenticatedUser);
      return authenticatedUser;
    },
    logout() {
      clearAccessToken();
      clearDemoUser();
      setSessionError(null);
      setUser(null);
    },
  }), [user, isLoading, sessionError]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}

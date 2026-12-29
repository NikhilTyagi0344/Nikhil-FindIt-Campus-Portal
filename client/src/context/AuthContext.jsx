import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { setAuthTokenHeader } from '../services/api';

const AuthContext = createContext(null);

const DEFAULT_COUNTS = {
  unreadNotifications: 0,
  reportsCount: 0,
  claimsCount: 0,
  bookmarksCount: 0,
};

/**
 * Provides authenticated user session state, live badge counters, and role flags
 * (`isAdmin`, `isAuthenticated`) across all FindIt routes.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [counts, setCounts] = useState(DEFAULT_COUNTS);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const data = await authService.getMe();
      setUser(data.user);
      setCounts(data.counts || DEFAULT_COUNTS);
      return data.user;
    } catch {
      setUser(null);
      setCounts(DEFAULT_COUNTS);
      setAuthTokenHeader(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    setUser(data.user);
    await refreshUser();
    return data;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    setUser(data.user);
    await refreshUser();
    return data;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
    setCounts(DEFAULT_COUNTS);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        counts,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        refreshUser,
        setUser,
        setCounts,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

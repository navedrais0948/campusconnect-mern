import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { TOKEN_STORAGE_KEY } from '../api/client';
import { authApi } from '../api/services';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({});
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [loading, setLoading] = useState(true);
  const hasNotifiedExpiryRef = useRef(false);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
    setStats({});
  }, []);

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      setUser(null);
      setStats({});
      setLoading(false);
      return null;
    }

    try {
      const { data } = await authApi.me();
      setUser(data.data.user);
      setStats(data.data.stats || {});
      return data.data.user;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      const hadSession = Boolean(localStorage.getItem(TOKEN_STORAGE_KEY));
      clearSession();
      if (hadSession && !hasNotifiedExpiryRef.current) {
        hasNotifiedExpiryRef.current = true;
        toast.error('Your session expired. Please sign in again.', { id: 'session-expired' });
      }
    };
    window.addEventListener('campusconnect:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('campusconnect:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const saveSession = (nextToken, nextUser) => {
    hasNotifiedExpiryRef.current = false;
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  };

  const registerStudent = async (payload) => {
    const { data } = await authApi.register(payload);
    saveSession(data.data.token, data.data.user);
    return data.data.user;
  };

  const loginStudent = async (credentials) => {
    const { data } = await authApi.login(credentials);
    saveSession(data.data.token, data.data.user);
    return data.data.user;
  };

  const loginAdmin = async (credentials) => {
    const { data } = await authApi.adminLogin(credentials);
    saveSession(data.data.token, data.data.user);
    return data.data.user;
  };

  const updateProfile = async (payload) => {
    const { data } = await authApi.updateProfile(payload);
    setUser(data.data.user);
    return data.data.user;
  };

  const logout = () => {
    clearSession();
  };

  const value = {
    user,
    token,
    stats,
    loading,
    isAuthenticated: Boolean(user && token),
    isStudent: user?.role === 'student',
    isAdmin: user?.role === 'admin',
    registerStudent,
    loginStudent,
    loginAdmin,
    updateProfile,
    refreshUser,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}

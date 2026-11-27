import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('sbms_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [initialized, setInitialized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    authAPI.status()
      .then((res) => { setInitialized(res.data?.initialized ?? false); })
      .catch(() => { setInitialized(false); })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await authAPI.login({ email, password });
    localStorage.setItem('sbms_token', res.data.token);
    localStorage.setItem('sbms_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    setInitialized(true);
    return res;
  }, []);

  const register = useCallback(async (data) => {
    const res = await authAPI.register(data);
    localStorage.setItem('sbms_token', res.data.token);
    localStorage.setItem('sbms_user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    setInitialized(true);
    return res;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('sbms_token');
    localStorage.removeItem('sbms_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, initialized, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

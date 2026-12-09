import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const { data } = await api.get('/auth/me');
      if (data.success) {
        setAdmin(data.admin);
      } else {
        setAdmin(null);
      }
    } catch {
      setAdmin(null);
      sessionStorage.removeItem('kriva_admin_token');
    } finally {
      setLoading(false);
    }
  }, []);

  // Only admin pages need the session check. Calling /auth/me for every public
  // visitor just produces an expected 401 in the browser console.
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!isAdminRoute || checked) return;
    setChecked(true);
    setLoading(true);
    checkAuth();
  }, [isAdminRoute, checked, checkAuth]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    if (data.token) {
      sessionStorage.setItem('kriva_admin_token', data.token);
    }
    setAdmin(data.admin);
    return data;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } finally {
      sessionStorage.removeItem('kriva_admin_token');
      setAdmin(null);
    }
  };

  return (
    <AuthContext.Provider value={{ admin, loading, login, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

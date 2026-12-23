import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('lemariori_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState({
    bannerUrl: '',
    promoBannerTitle: 'Uang Ditahan di Escrow',
    promoBannerSubtitle:
      'Terbukti palsu? Dana langsung kembali ke dompet Anda & ditarik mandiri tanpa persetujuan penjual.',
    categories: [],
  });

  const fetchPublicConfig = useCallback(async () => {
    try {
      const { data } = await api.get('/config');
      if (data) setConfig(data);
    } catch {
      // Gunakan fallback default bila server belum aktif
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem('lemariori_token');
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      localStorage.setItem('lemariori_user', JSON.stringify(data.user));
      return data.user;
    } catch {
      localStorage.removeItem('lemariori_token');
      localStorage.removeItem('lemariori_user');
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPublicConfig();
    refreshUser();
  }, [fetchPublicConfig, refreshUser]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('lemariori_token', data.token);
    localStorage.setItem('lemariori_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('lemariori_token', data.token);
    localStorage.setItem('lemariori_user', JSON.stringify(data.user));
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('lemariori_token');
    localStorage.removeItem('lemariori_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        config,
        setConfig,
        fetchPublicConfig,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus digunakan di dalam AuthProvider');
  return ctx;
};

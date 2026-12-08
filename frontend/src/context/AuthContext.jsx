import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('passiton_user');
      const token = localStorage.getItem('passiton_token');
      if (token && savedUser) {
        return JSON.parse(savedUser);
      }
    } catch (e) {
      console.warn('Could not parse saved user from localStorage', e);
    }
    return null;
  });

  const [loading, setLoading] = useState(() => {
    const token = localStorage.getItem('passiton_token');
    return !!token;
  });

  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadUser() {
      const token = localStorage.getItem('passiton_token');
      if (!token) {
        setLoading(false);
        setUser(null);
        return;
      }
      try {
        const currentUser = await api.getCurrentUser();
        setUser(currentUser);
        localStorage.setItem('passiton_user', JSON.stringify(currentUser));
      } catch (err) {
        console.error('Session validation check:', err);
        // Only clear session if token is explicitly rejected as unauthorized or forbidden
        if (err.status === 401 || err.status === 403) {
          localStorage.removeItem('passiton_token');
          localStorage.removeItem('passiton_user');
          setUser(null);
        } else {
          // If offline, timeout, or temporary server response, keep cached user session
          console.warn('Maintained offline/cached session during network glitch.');
        }
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, []);

  const login = async (credentials) => {
    setError(null);
    try {
      const data = await api.login(credentials);
      localStorage.setItem('passiton_token', data.token);
      const userData = {
        id: data.id,
        name: data.name,
        email: data.email,
        department: data.department,
        role: data.role,
        trustScore: data.trustScore,
        campusVerified: data.campusVerified,
        marketingConsent: data.marketingConsent,
        college: data.college,
        semester: data.semester,
        subjects: data.subjects,
        rollNumber: data.rollNumber,
        employeeId: data.employeeId,
        deletionRequested: data.deletionRequested,
        deletionReason: data.deletionReason,
        deletionRequestedAt: data.deletionRequestedAt,
      };
      localStorage.setItem('passiton_user', JSON.stringify(userData));
      setUser(userData);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const register = async (userData) => {
    setError(null);
    try {
      const data = await api.register(userData);
      return data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem('passiton_token');
    localStorage.removeItem('passiton_user');
    setUser(null);
  };

  const updateMarketingConsent = async (consent) => {
    try {
      const updated = await api.updateMarketingConsent(consent);
      setUser(updated);
      localStorage.setItem('passiton_user', JSON.stringify(updated));
      return updated;
    } catch (err) {
      console.error('Failed to update consent:', err);
      throw err;
    }
  };

  const updateUser = (updated) => {
    setUser(updated);
    localStorage.setItem('passiton_user', JSON.stringify(updated));
  };

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    updateMarketingConsent,
    updateUser,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

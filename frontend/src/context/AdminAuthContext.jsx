import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { adminAPI } from '../services/api';

const ADMIN_TOKEN_KEY = 'medicare_admin_token';
const ADMIN_USER_KEY = 'medicare_admin_user';

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [adminToken, setAdminToken] = useState(() => localStorage.getItem(ADMIN_TOKEN_KEY) || null);
  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem(ADMIN_USER_KEY);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      return parsed?.role === 'ADMIN' ? parsed : null;
    } catch {
      return null;
    }
  });
  const [adminLoading, setAdminLoading] = useState(Boolean(localStorage.getItem(ADMIN_TOKEN_KEY)));

  const clearAdminSession = useCallback(() => {
    setAdminToken(null);
    setAdminUser(null);
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    localStorage.removeItem(ADMIN_USER_KEY);
  }, []);

  const saveAdminSession = useCallback((token, admin) => {
    if (!token || !admin || admin.role !== 'ADMIN') {
      clearAdminSession();
      return;
    }
    setAdminToken(token);
    setAdminUser(admin);
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
    localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(admin));
  }, [clearAdminSession]);

  const verifyAdminSession = useCallback(async () => {
    const token = localStorage.getItem(ADMIN_TOKEN_KEY);
    if (!token) {
      clearAdminSession();
      setAdminLoading(false);
      return false;
    }

    setAdminLoading(true);
    try {
      const res = await adminAPI.getMe();
      const verifiedAdmin = res.data?.admin;
      if (verifiedAdmin && verifiedAdmin.role === 'ADMIN') {
        setAdminToken(token);
        setAdminUser(verifiedAdmin);
        localStorage.setItem(ADMIN_USER_KEY, JSON.stringify(verifiedAdmin));
        return true;
      }
      clearAdminSession();
      return false;
    } catch {
      clearAdminSession();
      return false;
    } finally {
      setAdminLoading(false);
    }
  }, [clearAdminSession]);

  useEffect(() => {
    if (localStorage.getItem(ADMIN_TOKEN_KEY)) {
      verifyAdminSession();
    } else {
      setAdminLoading(false);
    }
  }, [verifyAdminSession]);

  const isAdminAuthenticated = Boolean(adminToken && adminUser && adminUser.role === 'ADMIN');

  return (
    <AdminAuthContext.Provider
      value={{
        adminToken,
        adminUser,
        adminLoading,
        isAdminAuthenticated,
        loginAdmin: saveAdminSession,
        logoutAdmin: clearAdminSession,
        verifyAdminSession,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within AdminAuthProvider');
  }
  return ctx;
};

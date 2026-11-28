import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);
const STORAGE_KEY = 'choufmenu-demo-user';
const validRoles = ['manager', 'server', 'admin'];

function getStoredUser() {
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return null;
  const parsed = JSON.parse(stored);
  if (!parsed || !validRoles.includes(parsed.role) || typeof parsed.name !== 'string') {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }
  return parsed;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  const value = useMemo(() => ({
    user,
    login(role, name = 'Démo ChoufMenu') {
      const nextUser = { role, name };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      setUser(nextUser);
    },
    logout() {
      window.localStorage.removeItem(STORAGE_KEY);
      setUser(null);
    },
  }), [user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}

import { createContext, useContext, useEffect, useState } from 'react';
import * as auth from '../services/auth.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => auth.getToken());
  const [user, setUser] = useState(() => auth.getCurrentUser());

  async function login(email, password) {
    const session = await auth.login(email, password);
    setToken(session);
    setUser(auth.getCurrentUser());
    return session;
  }
  function logout() {
    auth.logout();
    setToken(null);
    setUser(null);
  }
  useEffect(() => {
    if (!token) return;
    const timer = setTimeout(() => {
      auth.logout();
      setToken(null);
      setUser(null);
    }, Math.max(0, token.expiresAt - Date.now()));
    return () => clearTimeout(timer);
  }, [token]);

  return <AuthContext.Provider value={{ token, user, login, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);

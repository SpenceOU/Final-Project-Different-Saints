import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import * as authService from '../services/authService';
import { decodeToken, isTokenExpired } from '../utils/jwt';
import { rotateCsrfToken } from '../utils/csrf';

const AuthContext = createContext(null);

// TOKEN STORAGE
// The token is kept in React state (memory) and copied to sessionStorage so a page refresh
// doesn't log the user out. sessionStorage is cleared when the tab closes and, unlike
// localStorage, isn't shared with other tabs. The production-grade option is an httpOnly,
// Secure, SameSite cookie set by a backend, which JavaScript can't read at all.
export const SESSION_KEY = 'ds-session';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  // Only show a "checking" state when there is a saved session to verify
  const [initializing, setInitializing] = useState(() => Boolean(sessionStorage.getItem(SESSION_KEY)));
  const [notice, setNotice] = useState('');
  const logoutTimer = useRef(null);

  const clearSession = useCallback(() => {
    clearTimeout(logoutTimer.current);
    sessionStorage.removeItem(SESSION_KEY);
    setToken(null);
    setUser(null);
    rotateCsrfToken();
  }, []);

  const logout = useCallback(
    (message = '') => {
      clearSession();
      setNotice(message);
    },
    [clearSession]
  );

  // Log the user out automatically the moment the token expires
  const scheduleExpiry = useCallback(
    (jwt) => {
      clearTimeout(logoutTimer.current);
      const { exp } = decodeToken(jwt) || {};
      if (!exp) return;
      const msLeft = exp * 1000 - Date.now();
      logoutTimer.current = setTimeout(() => {
        logout('Your session expired. Please log in again.');
      }, Math.max(msLeft, 0));
    },
    [logout]
  );

  const startSession = useCallback(
    (jwt, profile) => {
      sessionStorage.setItem(SESSION_KEY, jwt);
      setToken(jwt);
      setUser(profile);
      setNotice('');
      rotateCsrfToken();
      scheduleExpiry(jwt);
    },
    [scheduleExpiry]
  );

  // On first load, restore a saved session only if the token is still valid and untampered
  useEffect(() => {
    let active = true;
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (!saved) return undefined;

    async function restore() {
      if (!saved || isTokenExpired(saved)) {
        sessionStorage.removeItem(SESSION_KEY);
        return;
      }
      const profile = await authService.getUserFromToken(saved);
      if (!active) return;
      if (profile) {
        setToken(saved);
        setUser(profile);
        scheduleExpiry(saved);
      } else {
        sessionStorage.removeItem(SESSION_KEY);
      }
    }

    restore().finally(() => active && setInitializing(false));
    return () => {
      active = false;
    };
  }, [scheduleExpiry]);

  useEffect(() => () => clearTimeout(logoutTimer.current), []);

  const login = async (credentials) => {
    const { token: jwt, user: profile } = await authService.login(credentials);
    startSession(jwt, profile);
    return profile;
  };

  const register = async (details) => {
    const { token: jwt, user: profile } = await authService.register(details);
    startSession(jwt, profile);
    return profile;
  };

  const value = {
    user,
    token,
    isAuthenticated: Boolean(user && token),
    initializing,
    notice,
    clearNotice: () => setNotice(''),
    login,
    register,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside an AuthProvider');
  return context;
}

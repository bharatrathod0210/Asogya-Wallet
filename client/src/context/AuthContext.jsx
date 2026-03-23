import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import i18n from '../i18n';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('aw_token'));
  const [loading, setLoading] = useState(true);

  const storeAuth = (token, user) => {
    localStorage.setItem('aw_token', token);
    localStorage.setItem('aw_user', JSON.stringify(user));
    if (user.language) {
      localStorage.setItem('aw_lang', user.language);
      i18n.changeLanguage(user.language);
    }
    setToken(token);
    setUser(user);
  };

  const logout = useCallback(() => {
    localStorage.removeItem('aw_token');
    localStorage.removeItem('aw_user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const savedUser = localStorage.getItem('aw_user');
    const savedToken = localStorage.getItem('aw_token');
    if (savedUser && savedToken) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setToken(savedToken);
        if (parsedUser.language) {
          localStorage.setItem('aw_lang', parsedUser.language);
          i18n.changeLanguage(parsedUser.language);
        }
      } catch {
        logout();
      }
    }
    setLoading(false);
  }, [logout]);

  return (
    <AuthContext.Provider value={{ user, token, loading, storeAuth, logout, isAdmin: user?.role === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};

export default AuthContext;

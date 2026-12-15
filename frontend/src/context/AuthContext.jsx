import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { getToken, setAuthFailHandler, setToken } from '../api';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  // when the server rejects the token (expired / invalid), go back to the login page
  useEffect(() => {
    setAuthFailHandler(() => {
      setUser(null);
      setNotice('Your session expired. Please log in again.');
    });
  }, []);

  // after a page reload, use the saved token to get the user back
  useEffect(() => {
    if (!getToken()) {
      setLoading(false);
      return;
    }
    api.get('/auth/me')
      .then((r) => setUser(r.data.user))
      .catch(() => setToken(null))
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setToken(data.token);
    setUser(data.user);
    setNotice('');
    return data;
  };

  const logout = useCallback((message = '') => {
    setToken(null);
    setUser(null);
    setNotice(message);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, notice, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

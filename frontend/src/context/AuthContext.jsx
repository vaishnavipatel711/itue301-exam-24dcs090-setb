import { createContext, useContext, useState } from 'react';

const AuthContext = createContext();

// Reads the saved login (if any) so a page refresh does not log the user out
const loadSaved = () => {
  try {
    return JSON.parse(localStorage.getItem('auth')) || {};
  } catch {
    return {};
  }
};

export function AuthProvider({ children }) {
  const saved = loadSaved();
  const [user, setUser] = useState(saved.user || null);
  const [token, setToken] = useState(saved.token || null);
  const [role, setRole] = useState(saved.user ? saved.user.role : null);

  const login = (userData, tokenValue) => {
    setUser(userData);
    setToken(tokenValue);
    setRole(userData.role);
    localStorage.setItem('auth', JSON.stringify({ user: userData, token: tokenValue }));
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    setRole(null);
    localStorage.removeItem('auth');
  };

  return (
    <AuthContext.Provider value={{ user, token, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Small helper so components can write: const { token } = useAuth();
export const useAuth = () => useContext(AuthContext);
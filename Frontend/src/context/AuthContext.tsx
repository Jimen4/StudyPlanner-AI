import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, api } from '../services/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  theme: 'light' | 'dark';
  login: (token: string, userData: User) => void;
  logout: () => void;
  updateUser: (userData: User) => void;
  toggleTheme: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('studyplanner_user');
    return saved ? JSON.parse(saved) : {
      id: 1,
      name: 'Estudiante Demo',
      email: 'demo@studyplanner.ai',
      dailyTargetHours: 4,
      themePreference: 'dark'
    };
  });

  const [token, setToken] = useState<string | null>(() => localStorage.getItem('studyplanner_token') || 'demo_jwt_token_2026');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('studyplanner_theme');
    return (saved as 'light' | 'dark') || 'dark';
  });

  useEffect(() => {
    document.body.classList.remove('light', 'dark');
    document.body.classList.add(theme);
    localStorage.setItem('studyplanner_theme', theme);
  }, [theme]);

  const login = (newToken: string, userData: User) => {
    setToken(newToken);
    setUser(userData);
    localStorage.setItem('studyplanner_token', newToken);
    localStorage.setItem('studyplanner_user', JSON.stringify(userData));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('studyplanner_token');
    localStorage.removeItem('studyplanner_user');
  };

  const updateUser = (userData: User) => {
    setUser(userData);
    localStorage.setItem('studyplanner_user', JSON.stringify(userData));
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      theme,
      login,
      logout,
      updateUser,
      toggleTheme,
      isAuthenticated: !!user
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

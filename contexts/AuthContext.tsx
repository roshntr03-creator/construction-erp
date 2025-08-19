import React, { createContext, useState, useContext, useEffect } from 'react';
import type { User } from '../types';

// Mock user for demo
const MOCK_ADMIN_USER: User = { 
  id: 'USR-001', 
  name: 'أحمد محمود', 
  email: 'admin@company.com', 
  role: 'admin', 
  status: 'active', 
  avatarUrl: 'https://picsum.photos/100/100' 
};

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Check local storage for a saved user session
    try {
      const savedUser = localStorage.getItem('authUser');
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('authUser');
    }
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Mock authentication logic
    if (email === 'admin@company.com' && password === 'password') {
      setUser(MOCK_ADMIN_USER);
      localStorage.setItem('authUser', JSON.stringify(MOCK_ADMIN_USER));
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('authUser');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useNavigate } from 'react-router';

interface User {
  id: string;
  name: string;
  email: string;
  photo?: string;
  bio?: string;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check for stored user session
    const storedUser = localStorage.getItem('studysync_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    } else {
      navigate('/login');
    }
  }, [navigate]);

  const login = async (email: string, password: string) => {
    // Mock login - in production, this would call Firebase/Supabase
    const mockUser: User = {
      id: '1',
      name: email.split('@')[0],
      email,
      photo: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
    };
    setUser(mockUser);
    localStorage.setItem('studysync_user', JSON.stringify(mockUser));
    navigate('/');
  };

  const signup = async (name: string, email: string, password: string) => {
    // Mock signup
    const mockUser: User = {
      id: Date.now().toString(),
      name,
      email,
      photo: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
    };
    setUser(mockUser);
    localStorage.setItem('studysync_user', JSON.stringify(mockUser));
    navigate('/');
  };

  const loginWithGoogle = async () => {
    // Mock Google login
    const mockUser: User = {
      id: 'google-' + Date.now(),
      name: 'Google User',
      email: 'user@gmail.com',
      photo: 'https://api.dicebear.com/7.x/avataaars/svg?seed=google',
    };
    setUser(mockUser);
    localStorage.setItem('studysync_user', JSON.stringify(mockUser));
    navigate('/');
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('studysync_user');
    navigate('/login');
  };

  const updateProfile = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem('studysync_user', JSON.stringify(updatedUser));
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, loginWithGoogle, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

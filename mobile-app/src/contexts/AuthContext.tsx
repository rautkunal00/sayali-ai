import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL } from '../utils/config';

interface User {
  id: string;
  email: string;
  name?: string;
  createdAt?: string;
}

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<{
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name?: string) => Promise<boolean>;
  logout: () => Promise<void>;
}>( {
  user: null,
  isAuthenticated: false,
  loading: true,
  login: async () => false,
  register: async () => false,
  logout: async () => {},
});

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const storeTokens = async (tokens: { accessToken: string; refreshToken: string }) => {
    await SecureStore.setItemAsync('@sayali_tokens', JSON.stringify(tokens));
  };

  const storeUser = async (userData: User) => {
    await SecureStore.setItemAsync('@sayali_user', JSON.stringify(userData));
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json() as AuthResponse;
        await storeTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
        await storeUser(data.user);
        setUser(data.user);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Login error:', e);
      return false;
    }
  };

  const register = async (email: string, password: string, name?: string): Promise<boolean> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password, name }),
      });

      if (response.ok) {
        const data = await response.json() as AuthResponse;
        await storeTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken });
        await storeUser(data.user);
        setUser(data.user);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Register error:', e);
      return false;
    }
  };

  const logout = async () => {
    await SecureStore.deleteItemAsync('@sayali_tokens');
    await SecureStore.deleteItemAsync('@sayali_user');
    setUser(null);
  };

  useEffect(() => {
    let mounted = true;
    
    const loadAuthState = async () => {
      try {
        const tokensStr = await SecureStore.getItemAsync('@sayali_tokens');
        const userStr = await SecureStore.getItemAsync('@sayali_user');

        if (mounted && tokensStr && userStr) {
          const userData = JSON.parse(userStr);
          setUser(userData);
        }
      } catch (e) {
        console.error('Error loading auth state:', e);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };
    
    loadAuthState();
    
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated: !!user,
      loading,
      login,
      register,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
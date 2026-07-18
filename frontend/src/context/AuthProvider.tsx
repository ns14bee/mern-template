import axios from 'axios';
import { useEffect, useState, type ReactNode } from 'react';
import { api } from '../api/axios';
import type { User } from '../types/user';
import { AuthContext } from './AuthContext';

interface AuthResponse {
  token: string;
  user: User;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authError, setAuthError] = useState(false);

  useEffect(() => {
    async function hydrateFromToken() {
      const token = localStorage.getItem('token');
      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const { data } = await api.get<{ user: User }>('/auth/me');
        setUser(data.user);
      } catch (err) {
        // Only an actual 401 means the token is invalid/expired — anything else
        // (network error, backend down, 5xx) shouldn't silently log the user out.
        if (axios.isAxiosError(err) && err.response?.status === 401) {
          localStorage.removeItem('token');
        } else {
          setAuthError(true);
        }
      } finally {
        setIsLoading(false);
      }
    }

    void hydrateFromToken();
  }, []);

  async function login(email: string, password: string) {
    const { data } = await api.post<AuthResponse>('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    setUser(data.user);
    setAuthError(false);
  }

  async function register(name: string, email: string, password: string) {
    const { data } = await api.post<AuthResponse>('/auth/register', { name, email, password });
    localStorage.setItem('token', data.token);
    setUser(data.user);
    setAuthError(false);
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
    setAuthError(false);
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, authError, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

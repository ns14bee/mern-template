import { createContext } from 'react';
import type { User } from '../types/user';

export interface AuthContextValue {
  user: User | null;
  isLoading: boolean;
  /** True when session verification failed for a reason other than an invalid/expired
   * token (e.g. the API was unreachable) — distinct from "not logged in". */
  authError: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

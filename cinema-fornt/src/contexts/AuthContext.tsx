import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { jwtDecode } from 'jwt-decode';
import type { JwtPayload, Role } from '../types/auth';

interface AuthUser {
  id: number;
  email: string;
  role: Role;
  nome?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  login: (token: string, nome?: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function parseToken(token: string): AuthUser | null {
  try {
    const payload = jwtDecode<JwtPayload>(token);
    const now = Date.now() / 1000;
    if (payload.exp < now) return null;
    return { id: payload.sub, email: payload.email, role: payload.role };
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [user, setUser] = useState<AuthUser | null>(() => {
    const stored = localStorage.getItem('token');
    const nome = localStorage.getItem('userNome') ?? undefined;
    if (!stored) return null;
    const parsed = parseToken(stored);
    return parsed ? { ...parsed, nome } : null;
  });

  useEffect(() => {
    if (token) {
      const parsed = parseToken(token);
      if (!parsed) {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      }
    }
  }, [token]);

  const login = useCallback((newToken: string, nome?: string) => {
    const parsed = parseToken(newToken);
    if (!parsed) return;
    localStorage.setItem('token', newToken);
    if (nome) localStorage.setItem('userNome', nome);
    setToken(newToken);
    setUser({ ...parsed, nome });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('userNome');
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, token, login, logout, isAuthenticated: !!user }),
    [user, token, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

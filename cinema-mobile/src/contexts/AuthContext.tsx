// src/contexts/AuthContext.tsx
import { jwtDecode } from 'jwt-decode';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import * as SecureStore from 'expo-secure-store';
import { AuthUser, JwtPayload } from '../types/api.types';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  tokenPayload: JwtPayload | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (token: string, nome?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({} as AuthContextValue);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [tokenPayload, setTokenPayload] = useState<JwtPayload | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Carrega sessão salva ao iniciar o app
  useEffect(() => {
    (async () => {
      try {
        const savedToken = await SecureStore.getItemAsync('token');
        const savedNome = await SecureStore.getItemAsync('userNome');
        if (savedToken) {
          const decoded = parseToken(savedToken, savedNome ?? undefined);
          if (decoded) {
            setToken(savedToken);
            setUser(decoded);
            setTokenPayload(jwtDecode<JwtPayload>(savedToken));
          } else {
            // Token expirado — limpa
            await SecureStore.deleteItemAsync('token');
            await SecureStore.deleteItemAsync('userNome');
          }
        }
      } catch {
        // silencia erros de leitura do SecureStore
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = useCallback(async (newToken: string, nome?: string) => {
    const decoded = parseToken(newToken, nome);
    if (!decoded) throw new Error('Token inválido recebido do servidor.');
    await SecureStore.setItemAsync('token', newToken);
    if (nome) await SecureStore.setItemAsync('userNome', nome);
    setToken(newToken);
    setUser(decoded);
    setTokenPayload(jwtDecode<JwtPayload>(newToken));
  }, []);

  const logout = useCallback(async () => {
    await SecureStore.deleteItemAsync('token');
    await SecureStore.deleteItemAsync('userNome');
    setToken(null);
    setUser(null);
    setTokenPayload(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        tokenPayload,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

// ─── helpers ─────────────────────────────────────────────────────────────────

function parseToken(token: string, nome?: string): AuthUser | null {
  try {
    const payload = jwtDecode<JwtPayload>(token);
    // Verifica expiração
    if (payload.exp * 1000 < Date.now()) return null;
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      nome,
    };
  } catch {
    return null;
  }
}

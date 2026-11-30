import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { configureApi } from '../lib/api';
import { isTokenExpired } from '../lib/jwt';
import { readJSON, STORAGE_KEYS, writeJSON } from '../lib/storage';
import { authApi } from '../services';

interface Session {
  token: string;
  id: number;
  username: string;
  name?: string;
}

type AuthStatus = 'anonymous' | 'authenticated' | 'expired';

interface AuthContextValue {
  user: Session | null;
  status: AuthStatus;
  isAuthenticated: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  dismissExpired: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadInitial(): { user: Session | null; status: AuthStatus } {
  const saved = readJSON<Session | null>(STORAGE_KEYS.auth, null);
  if (!saved?.token) return { user: null, status: 'anonymous' };
  if (isTokenExpired(saved.token)) {
    writeJSON(STORAGE_KEYS.auth, null);
    return { user: null, status: 'expired' };
  }
  return { user: saved, status: 'authenticated' };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(loadInitial, []);
  const [user, setUser] = useState<Session | null>(initial.user);
  const [status, setStatus] = useState<AuthStatus>(initial.status);
  const userRef = useRef(user);
  userRef.current = user;

  const expire = useCallback(() => {
    // Sessão inválida: remove só o token. Carrinho e checkout ficam intactos.
    writeJSON(STORAGE_KEYS.auth, null);
    setUser(null);
    setStatus('expired');
  }, []);

  // Configura o cliente HTTP uma única vez, lendo o token sempre atualizado.
  useState(() => configureApi({ getToken: () => userRef.current?.token ?? null, onUnauthorized: expire }));

  const persist = (s: Session | null) => {
    writeJSON(STORAGE_KEYS.auth, s);
    userRef.current = s;
    setUser(s);
  };

  const loadProfile = useCallback(async () => {
    try {
      const profile = await authApi.profile();
      const current = userRef.current;
      if (current) persist({ ...current, name: profile.name });
    } catch {
      /* nome é opcional; o username já basta */
    }
  }, []);

  const login = useCallback(
    async (identifier: string, password: string) => {
      const res = await authApi.login({ username: identifier.trim(), password });
      persist({ token: res.token, id: res.id, username: res.username });
      setStatus('authenticated');
      void loadProfile();
    },
    [loadProfile],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const cleanEmail = email.trim().toLowerCase();
      // A API exige `username` sem espaços; usamos o próprio e-mail para o cliente só lembrar de um dado.
      await authApi.register({ name: name.trim(), username: cleanEmail, email: cleanEmail, password });
      await login(cleanEmail, password);
    },
    [login],
  );

  const logout = useCallback(() => {
    persist(null);
    setStatus('anonymous');
  }, []);

  const dismissExpired = useCallback(() => setStatus((s) => (s === 'expired' ? 'anonymous' : s)), []);

  useEffect(() => {
    if (user && !user.name) void loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sincroniza logout/login entre abas.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEYS.auth) return;
      const next = readJSON<Session | null>(STORAGE_KEYS.auth, null);
      userRef.current = next;
      setUser(next);
      setStatus(next ? 'authenticated' : 'anonymous');
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value: AuthContextValue = {
    user,
    status,
    isAuthenticated: status === 'authenticated' && !!user,
    login,
    register,
    logout,
    dismissExpired,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth fora do AuthProvider');
  return ctx;
}

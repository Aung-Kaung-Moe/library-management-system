import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { User } from "../types";
import { clearSession, getToken, getUser, setSession } from "../lib/auth";
import { apiFetch } from "../lib/api";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  loginSession: (token: string, user: User) => void;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  token: null,
  loginSession: () => {},
  logout: async () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(() => getUser());
  const [token, setToken] = useState<string | null>(() => getToken());

  useEffect(() => {
    const onStorage = () => {
      setUser(getUser());
      setToken(getToken());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const loginSession = useCallback((nextToken: string, nextUser: User) => {
    setSession(nextToken, nextUser);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(async () => {
    const currentToken = getToken();
    if (currentToken) {
      try {
        await apiFetch("/auth/logout", { method: "POST" }, currentToken);
      } catch {
        // ignore logout network errors
      }
    }
    clearSession();
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, loginSession, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

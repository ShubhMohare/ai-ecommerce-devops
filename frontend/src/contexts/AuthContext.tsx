import React, { createContext, useEffect, useState } from "react";

type AuthContextType = {
  accessToken: string | null;
  setAccessToken: (t: string | null) => void;
  fetchWithAuth: (input: RequestInfo, init?: RequestInit) => Promise<Response>;
  isRestoring: boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  const BASE_URL = import.meta.env.VITE_BACKEND_URL;

  useEffect(() => {
    fetch(BASE_URL + "/auth/refresh", {
      method: "POST",
      credentials: "include",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.access_token) setAccessToken(d.access_token);
      })
      .catch(() => {})
      .finally(() => setIsRestoring(false));
  }, []);

  const fetchWithAuth = async (input: RequestInfo, init: RequestInit = {}) => {
    const headers = new Headers((init.headers as HeadersInit) || {});
    if (accessToken) headers.set("Authorization", `Bearer ${accessToken}`);

    let res = await fetch(input, { ...init, headers, credentials: "include" });
    if (res.status === 401) {
      const r = await fetch("/auth/refresh", {
        method: "POST",
        credentials: "include",
      });
      if (r.ok) {
        const d = await r.json();
        setAccessToken(d.access_token);
        headers.set("Authorization", `Bearer ${d.access_token}`);
        res = await fetch(input, { ...init, headers, credentials: "include" });
      }
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{ accessToken, setAccessToken, fetchWithAuth, isRestoring }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export { AuthContext };
export type { AuthContextType };

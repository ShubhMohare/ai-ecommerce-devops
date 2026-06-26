import React, { createContext, useEffect, useMemo, useState } from "react";
import axios from "axios";

type AuthContextType = {
  accessToken: string | null;
  setAccessToken: (t: string | null) => void;
  api: ReturnType<typeof axios.create>;
  isRestoring: boolean;
};

const authContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isRestoring, setIsRestoring] = useState(true);

  const BASE_URL = import.meta.env.VITE_BACKEND_URL;

  const api = useMemo(
    () =>
      axios.create({
        baseURL: BASE_URL,
        withCredentials: true,
      }),
    [BASE_URL]
  );

  useEffect(() => {
    api
      .post("/auth/refresh")
      .then((res) => {
        if (res.data?.access_token) setAccessToken(res.data.access_token);
      })
      .catch(() => {})
      .finally(() => setIsRestoring(false));
  }, [BASE_URL, api]);

  useEffect(() => {
    const reqInterceptor = api.interceptors.request.use((config) => {
      if (accessToken) {
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
      return config;
    });

    const resInterceptor = api.interceptors.response.use(
      (res) => res,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshRes = await api.post("/auth/refresh");
            const newToken = refreshRes.data?.access_token ?? null;

            setAccessToken(newToken);
            originalRequest.headers = originalRequest.headers ?? {};
            originalRequest.headers.Authorization = `Bearer ${newToken}`;

            return api(originalRequest);
          } catch {
            setAccessToken(null);
          }
        }

        return Promise.reject(error);
      }
    );

    return () => {
      api.interceptors.request.eject(reqInterceptor);
      api.interceptors.response.eject(resInterceptor);
    };
  }, [accessToken, api]);

  return (
    <authContext.Provider
      value={{ accessToken, setAccessToken, api, isRestoring }}
    >
      {children}
    </authContext.Provider>
  );
};

export { authContext as AuthContext };
export type { AuthContextType };

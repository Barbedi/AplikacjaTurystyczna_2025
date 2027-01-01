import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { API_URL } from "@env";
import * as SecureStore from "expo-secure-store";
import { queryClient } from "./queryClient";

const ACCESS_TOKEN_KEY = "HIKEUP_ACCESS_TOKEN";
const REFRESH_TOKEN_KEY = "HIKEUP_REFRESH_TOKEN";

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
});

if (!API_URL) {
  console.error("Brak API_URL. Skopiuj mobile/.env.example jako mobile/.env.");
}

let authToken: string | null = null;
let onSessionExpired = () => {};

/** Wywoływane, gdy sesji nie da się już odnowić. */
export const setSessionExpiredHandler = (handler: () => void) => {
  onSessionExpired = handler;
};

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common["Authorization"];
  }
};

export const saveTokens = async (token: string, refreshToken?: string) => {
  await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, token);
  if (refreshToken)
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
  setAuthToken(token);
};

export const loadTokens = async () => {
  const token = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  if (token) setAuthToken(token);
  return token;
};

export const clearTokens = async () => {
  await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
  await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  setAuthToken(null);
  queryClient.clear(); // następna osoba nie zobaczy cudzych danych
};

export const loginUser = async (email: string, password: string) => {
  const res = await api.post("/login", { email, password });
  const { token, refreshToken } = res.data;

  if (token) await saveTokens(token, refreshToken);
  return res.data;
};

export const getAuthenticatedUser = async () => {
  const res = await api.get("/authenticate");
  return res.data;
};

export const logoutUser = async () => {
  try {
    await api.get("/logout");
  } finally {
    await clearTokens();
  }
};

/**
 * Sprawdza zapisaną sesję przy starcie. Bez zasięgu wpuszcza do aplikacji,
 * bo w górach to normalne, a serwer i tak sprawdzi token później.
 */
export const restoreSession = async () => {
  if (!(await loadTokens())) return false;
  try {
    await getAuthenticatedUser();
    return true;
  } catch (error) {
    const status = (error as AxiosError).response?.status;
    return status !== 401 && status !== 403;
  }
};

const requestNewToken = async (): Promise<string | null> => {
  const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  if (!refreshToken) return null;

  try {
    const res = await api.post("/refresh", { refreshToken });
    const { token, refreshToken: newRefresh } = res.data;
    if (token) await saveTokens(token, newRefresh);
    return token ?? null;
  } catch (error) {
    // Brak sieci nie wylogowuje; robi to dopiero odmowa serwera.
    const status = (error as AxiosError).response?.status;
    if (status === 401 || status === 403) {
      await clearTokens();
      onSessionExpired();
    }
    return null;
  }
};

let refreshing: Promise<string | null> | null = null;

/** Kilka zapytań naraz czeka na jedno odnowienie. */
const refreshAccessToken = () => {
  refreshing ??= requestNewToken().finally(() => {
    refreshing = null;
  });
  return refreshing;
};

interface RetryableAxiosRequest extends AxiosRequestConfig {
  _retry?: boolean;
  headers?: Record<string, any>;
}

const SESSION_PATHS = ["/login", "/register", "/refresh", "/logout"];

// Zadanie GPS może wystartować w tle, zanim ekran wczyta token.
api.interceptors.request.use(async (config) => {
  if (!authToken && !SESSION_PATHS.includes(config.url ?? "")) {
    const token = await loadTokens();
    if (token) config.headers.set("Authorization", `Bearer ${token}`);
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableAxiosRequest | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !SESSION_PATHS.includes(originalRequest.url ?? "")
    ) {
      originalRequest._retry = true;

      const newToken = await refreshAccessToken();
      if (newToken && originalRequest) {
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers["Authorization"] = `Bearer ${newToken}`;
        return api(originalRequest);
      }
    }

    return Promise.reject(error);
  },
);

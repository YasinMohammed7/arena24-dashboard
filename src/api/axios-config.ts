import axios from "axios";
import { tokenStorage } from "../utils/auth";
import { refreshToken as refreshTokenApi } from "./services/auth";

const BASE_API_URL = import.meta.env.VITE_API_BASE_URL;

const api = axios.create({
  baseURL: BASE_API_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor to add JWT token to all requests
api.interceptors.request.use(
  (config) => {
    const token = tokenStorage.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Shared refresh state to avoid concurrent refreshes
let refreshPromise: Promise<{
  access_token: string;
  refresh_token: string;
}> | null = null;

async function doRefreshOnce() {
  if (!refreshPromise) {
    const currentRefreshToken = tokenStorage.getRefreshToken();
    if (!currentRefreshToken) {
      throw new Error("No refresh token");
    }
    refreshPromise = refreshTokenApi(currentRefreshToken)
      .then((tokens) => {
        tokenStorage.setTokens(tokens.access_token, tokens.refresh_token);
        return tokens;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401) {
      const urlPath: string = (originalRequest?.url ?? "").toString();
      // Do not try to refresh on auth endpoints (login/refresh/register)
      if (
        urlPath.includes("/api/auth/login") ||
        urlPath.includes("/api/auth/refresh") ||
        urlPath.includes("/api/auth/register")
      ) {
        return Promise.reject(error);
      }
      // If already retried once on this request, don't loop
      if (originalRequest._retry) {
        return Promise.reject(error);
      }
      originalRequest._retry = true;

      try {
        await doRefreshOnce();

        const newAccessToken = tokenStorage.getAccessToken();
        if (!newAccessToken) {
          return Promise.reject(error);
        }

        // Update Authorization header and retry original request
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        tokenStorage.clearAuth();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;

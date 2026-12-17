import axios from "axios";
import type { AxiosInstance } from "axios";

// ✅ Uses env variable in production, falls back to localhost in dev
const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

console.log("🔗 API Base URL:", baseURL);

export const api: AxiosInstance = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

const AUTH_PUBLIC_ROUTES = [
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
  "/reset-password-email-sent",
  "/verify-email",
];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;
    const url = originalRequest?.url || "";
    const isAuthAttempt =
      url.includes("/auth/refresh-token") ||
      url.includes("/auth/login") ||
      url.includes("/auth/register");

    if (error.response?.status === 401 && !originalRequest?._retry && !isAuthAttempt) {
      originalRequest._retry = true;
      try {
        await api.post("/auth/refresh-token");
        return api.request(originalRequest);
      } catch (err) {
        localStorage.clear();
        const currentPath = window.location.pathname;
        const isOnPublicRoute =
          currentPath === "/" ||
          AUTH_PUBLIC_ROUTES.some((route) => currentPath.startsWith(route));
        if (!isOnPublicRoute && !url.includes("/auth/current-user")) {
          window.location.href = "/login";
        }
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);
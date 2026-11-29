import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { authClient } from "./auth-client";

const baseUrl =
  (process.env.NODE_ENV === "development"
    ? process.env.NEXT_PUBLIC_DEV_API_BASE_URL
    : process.env.NEXT_PUBLIC_API_BASE_URL) || "http://localhost:9000/api/v1";

/**
 * Pre-configured Axios instance for GM Lead Generator API calls.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: baseUrl,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 15000,
  withCredentials: true,
});

// Request interceptor: attach Better Auth Bearer token + handle FormData
apiClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      try {
        const { data: session } = await authClient.getSession();
        if (session?.session?.token) {
          config.headers.Authorization = `Bearer ${session.session.token}`;
        }
      } catch {
        // Proceed without Bearer header if session lookup fails
      }
    }

    // Handle FormData uploads properly so boundary is auto-generated
    if (typeof FormData !== "undefined" && config.data instanceof FormData) {
      if (config.headers) {
        delete config.headers["Content-Type"];
      }
    }
    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// Response interceptor for consistent error extraction
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error: AxiosError<{ error?: string; message?: string }>) => {
    const errorMessage =
      error.response?.data?.error ||
      error.response?.data?.message ||
      error.message ||
      "An unexpected network error occurred";

    // Enhance error with clean extracted server message
    error.message = errorMessage;

    return Promise.reject(error);
  }
);

export default apiClient;

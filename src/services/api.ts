// lib/axios.ts
import axios, {
    AxiosInstance,
    AxiosRequestConfig,
    AxiosResponse,
    AxiosError,
    InternalAxiosRequestConfig
} from "axios";
import Cookies from "js-cookie";
import { toast } from "sonner";

type TError = {
    code: number;
    message: string;
};

// Types
export interface ApiError {
    message: string;
    status: number;
    data?: any;
    error?: TError;
}

export interface ApiResponse<T = any> {
    data: T;
    message?: string;
    success: boolean;
}

// Environment configuration
const API_CONFIG = {
    baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api",
    // timeout: 30000,
    headers: {
        "Content-Type": "application/json"
    }
} as const;

// Create axios instance
const axiosInstance: AxiosInstance = axios.create(API_CONFIG);

// Request interceptor for authentication and logging
axiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = Cookies.get("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        // Add request ID for tracking
        config.headers["X-Request-ID"] = crypto.randomUUID();

        // Log request in development
        // if (process.env.NODE_ENV === 'development') {
        //     console.log(`🚀 ${config.method?.toUpperCase()} ${config.url}`, {
        //         headers: config.headers,
        //         data: config.data
        //     });
        // }

        return config;
    },
    (error: AxiosError) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling and logging
axiosInstance.interceptors.response.use(
    (response: AxiosResponse) => {
        // Log successful responses in development
        // if (process.env.NODE_ENV === 'development') {
        //     console.log(
        //         `✅ ${response.config.method?.toUpperCase()} ${response.config.url}`,
        //         {
        //             status: response.status,
        //             data: response.data
        //         }
        //     );
        // }

        return response;
    },
    async (error: AxiosError) => {
        // Handle 401 unauthorized - token refresh logic
        // if (error.response?.status === 401 && !originalRequest._retry) {
        //     originalRequest._retry = true;

        //     try {
        //         // Attempt to refresh token
        //         const refreshToken =
        //             typeof window !== "undefined"
        //                 ? Cookies.get("refreshToken")
        //                 : null;

        //         if (refreshToken) {
        //             const response = await axios.post("/api/auth/refresh", {
        //                 refreshToken
        //             });

        //             const { accessToken } = response.data;

        //             if (typeof window !== "undefined") {
        //                 Cookies.set("token", accessToken);
        //             }

        //             // Retry original request with new token
        //             originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        //             return axiosInstance(originalRequest);
        //         }
        //     } catch (refreshError) {
        //         // Refresh failed, redirect to login
        //         if (typeof window !== "undefined") {
        //             Cookies.remove("token");
        //             window.location.href = "/auth/sign-in";
        //         }
        //     }
        // }

        if (error.response?.status === 401) {
            toast.error("Session expired");
            if (typeof window !== "undefined") {
                Cookies.remove("token");
                window.location.href = "/auth/sign-in";
            }
            return Promise.reject(error);
        }

        // Handle different error types
        const apiError: ApiError = {
            message:
                (error.response?.data as { message?: string })?.message ||
                error.message ||
                "An error occurred",
            status: error.response?.status || 500,
            data: error.response?.data
        };

        // Log errors in development
        // if (process.env.NODE_ENV === 'development') {
        //     console.error(
        //         `❌ ${error.config?.method?.toUpperCase()} ${error.config?.url}`,
        //         {
        //             status: apiError.status,
        //             message: apiError.message,
        //             data: apiError.data
        //         }
        //     );
        // }

        // toast.error(apiError.message);

        return Promise.reject(apiError);
    }
);

// API wrapper functions
export const api = {
    // GET request
    get: <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> =>
        axiosInstance
            .get<ApiResponse<T>>(url, config)
            .then((res) => res.data.data),

    // POST request
    post: <T = any>(
        url: string,
        data?: any,
        config?: AxiosRequestConfig
    ): Promise<T> =>
        axiosInstance
            .post<ApiResponse<T>>(url, data, config)
            .then((res) => res.data.data),

    // PUT request
    put: <T = any>(
        url: string,
        data?: any,
        config?: AxiosRequestConfig
    ): Promise<T> =>
        axiosInstance
            .put<ApiResponse<T>>(url, data, config)
            .then((res) => res.data.data),

    // PATCH request
    patch: <T = any>(
        url: string,
        data?: any,
        config?: AxiosRequestConfig
    ): Promise<T> =>
        axiosInstance
            .patch<ApiResponse<T>>(url, data, config)
            .then((res) => res.data.data),

    // DELETE request
    delete: <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> =>
        axiosInstance
            .delete<ApiResponse<T>>(url, config)
            .then((res) => res.data.data),

    // File upload
    upload: <T = any>(
        url: string,
        file: File,
        onUploadProgress?: (progress: number) => void
    ): Promise<T> => {
        const formData = new FormData();
        formData.append("file", file);

        return axiosInstance
            .post<ApiResponse<T>>(url, formData, {
                headers: {
                    "Content-Type": "multipart/form-data"
                },
                onUploadProgress: (progressEvent) => {
                    if (onUploadProgress && progressEvent.total) {
                        const progress = Math.round(
                            (progressEvent.loaded * 100) / progressEvent.total
                        );
                        onUploadProgress(progress);
                    }
                }
            })
            .then((res) => res.data.data);
    },

    // Download file
    download: (url: string, filename?: string) =>
        axiosInstance
            .get(url, {
                responseType: "blob"
            })
            .then((response) => {
                const blob = new Blob([response.data]);
                const downloadUrl = window.URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = downloadUrl;
                link.download = filename || "download";
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(downloadUrl);
            })
};

// Server-side API calls (for server components and API routes)
export const serverApi = {
    get: <T = any>(
        url: string,
        config?: AxiosRequestConfig & { token?: string }
    ): Promise<T> => {
        const { token, ...restConfig } = config || {};
        return axios
            .get<ApiResponse<T>>(url, {
                ...restConfig,
                baseURL: API_CONFIG.baseURL,
                headers: {
                    ...API_CONFIG.headers,
                    ...(token && { Authorization: `Bearer ${token}` }),
                    ...restConfig.headers
                }
            })
            .then((res) => res.data.data);
    },

    post: <T = any>(
        url: string,
        data?: any,
        config?: AxiosRequestConfig & { token?: string }
    ): Promise<T> => {
        const { token, ...restConfig } = config || {};
        return axios
            .post<ApiResponse<T>>(url, data, {
                ...restConfig,
                baseURL: API_CONFIG.baseURL,
                headers: {
                    ...API_CONFIG.headers,
                    ...(token && { Authorization: `Bearer ${token}` }),
                    ...restConfig.headers
                }
            })
            .then((res) => res.data.data);
    }
};

// Request cancellation utility
export const createCancelToken = () => {
    const controller = new AbortController();
    return {
        token: controller.signal,
        cancel: (reason?: string) => controller.abort(reason)
    };
};

// Retry utility for failed requests
export const retryRequest = async <T>(
    requestFn: () => Promise<T>,
    maxRetries: number = 3,
    delay: number = 1000
): Promise<T> => {
    let lastError: Error;

    for (let i = 0; i <= maxRetries; i++) {
        try {
            return await requestFn();
        } catch (error) {
            lastError = error as Error;

            if (i === maxRetries) break;

            // Exponential backoff
            await new Promise((resolve) =>
                setTimeout(resolve, delay * Math.pow(2, i))
            );
        }
    }

    throw lastError!;
};

export default axiosInstance;

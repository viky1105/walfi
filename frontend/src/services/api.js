import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("walfi_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    const isAuthCall = url.includes("/auth/");

    if (error.response?.status === 401 && !isAuthCall) {
      localStorage.removeItem("walfi_token");
      if (window.location.pathname !== "/" && window.location.pathname !== "/login") {
        window.location.assign("/");
      }
    }

    return Promise.reject(error);
  },
);

export default api;

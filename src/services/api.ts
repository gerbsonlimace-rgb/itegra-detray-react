import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_STRAPI_API_URL || "http://localhost:1337/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Interceptador de requisição
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  // Lista de endpoints públicos
  const publicEndpoints = [
    "/auth/local",
    "/auth/forgot-password",
    "/auth/reset-password"
  ];

  const isPublic = publicEndpoints.some((endpoint) => config.url?.includes(endpoint));

  if (token && !isPublic) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Interceptador de resposta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export default api;

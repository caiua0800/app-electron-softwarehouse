// src/services/api.ts
import axios from "axios";
import { authService } from "./authService";

let isRefreshing = false;
let failedRequestsQueue: ((token: string) => void)[] = [];

const api = axios.create({
  baseURL: "https://api.softwarehousecaiuademello.com.br",
});

// Interceptor de REQUISIÇÃO (o que você já tinha)
api.interceptors.request.use(
  (config) => {
    const token = authService.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 👇 INTERCEPTOR DE RESPOSTA (A NOVA MÁGICA) 👇
api.interceptors.response.use(
  (response) => response, // Se a resposta for sucesso, não faz nada
  async (error) => {
    const originalRequest = error.config;

    // Se o erro for 401/403 e NÃO for da rota de refresh
    if (
      (error.response.status === 401 || error.response.status === 403) &&
      !originalRequest._retry
    ) {
      if (isRefreshing) {
        // Se já estiver atualizando o token, adiciona a requisição na fila
        return new Promise((resolve, reject) => {
          failedRequestsQueue.push((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const newAccessToken = await authService.refreshToken();
        // Refez o token com sucesso, agora processa a fila
        failedRequestsQueue.forEach((promise) => promise(newAccessToken));
        failedRequestsQueue = [];

        // Tenta a requisição original novamente com o novo token
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Se o refresh falhar, o authService.logout() já foi chamado
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;

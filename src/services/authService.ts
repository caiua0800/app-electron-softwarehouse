// src/services/authService.ts
import api from "./api";

const TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";

export const authService = {
  login: async (email: string, password: string, rememberMe: boolean) => {
    const response = await api.post("/auth/login", {
      email,
      password,
      rememberMe,
    });
    const { accessToken, refreshToken } = response.data;
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    return response.data;
  },

  // 👇 FUNÇÃO DE LOGOUT ATUALIZADA 👇
  logout: () => {
    const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
    if (refreshToken) {
      // Tenta invalidar o token no backend, mas não espera pela resposta
      api.post("/auth/logout", { refreshToken }).catch(console.error);
    }
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    // Força o recarregamento e redirecionamento para o login
    window.location.href = "/login";
  },

  getAccessToken: () => {
    return localStorage.getItem(TOKEN_KEY);
  },

  // 👇 NOVA FUNÇÃO PARA PEGAR O REFRESH TOKEN 👇
  getRefreshToken: () => {
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  // 👇 NOVA FUNÇÃO PARA ATUALIZAR O TOKEN 👇
  refreshToken: async () => {
    try {
      const refreshToken = authService.getRefreshToken();
      const response = await api.post("/auth/refresh", { refreshToken });
      const { accessToken } = response.data;
      localStorage.setItem(TOKEN_KEY, accessToken);
      return accessToken;
    } catch (error) {
      authService.logout(); // Se o refresh falhar, desloga o usuário
      return Promise.reject(error);
    }
  },

  isLoggedIn: () => {
    return !!localStorage.getItem(TOKEN_KEY);
  },
};

// src/services/api.ts
import axios, { AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';

const BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL ?? 'http://localhost:3000';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request interceptor: injeta Bearer token ─────────────────────────────
api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ─── Response interceptor: trata erros globais ────────────────────────────
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (!error.response) {
      // Sem conexão ou timeout
      let msg: string;
      if (error.code === 'ECONNABORTED') {
        msg = `Tempo limite atingido. Verifique se a API está rodando em ${BASE_URL}`;
      } else if (error.code === 'ECONNREFUSED' || error.message?.includes('Network Error')) {
        msg = `Não foi possível conectar ao servidor (${BASE_URL}). Verifique se a API está rodando e o IP está correto no .env`;
      } else {
        msg = 'Sem conexão com o servidor. Verifique sua internet e se a API está ativa.';
      }
      return Promise.reject(new Error(msg));
    }

    const { status, data } = error.response as { status: number; data: any };

    switch (status) {
      case 401:
        // Token expirado/inválido — limpa sessão (AuthContext reage a isso via SecureStore)
        await SecureStore.deleteItemAsync('token');
        return Promise.reject(new Error('Sessão expirada. Faça login novamente.'));
      case 403:
        return Promise.reject(new Error('Você não tem permissão para realizar esta ação.'));
      case 404:
        return Promise.reject(
          new Error(extractMessage(data) ?? 'Recurso não encontrado.')
        );
      case 409:
        return Promise.reject(
          new Error(extractMessage(data) ?? 'Já existe um registro com esses dados.')
        );
      case 400:
        return Promise.reject(
          new Error(extractMessage(data) ?? 'Dados inválidos. Verifique as informações.')
        );
      case 500:
      case 502:
      case 503:
        return Promise.reject(
          new Error('Erro no servidor. Tente novamente mais tarde.')
        );
      default:
        return Promise.reject(
          new Error(extractMessage(data) ?? `Erro inesperado (${status}).`)
        );
    }
  }
);

function extractMessage(data: any): string | null {
  if (!data) return null;
  if (typeof data.message === 'string') return data.message;
  if (Array.isArray(data.message)) return data.message.join(' ');
  return null;
}

export default api;

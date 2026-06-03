// src/services/auth.service.ts
import {
  ForgotPasswordResponse,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  ResetPasswordResponse,
  UserResponse,
} from '../types/api.types';
import api from './api';

export const authService = {
  async login(data: LoginRequest): Promise<LoginResponse> {
    const res = await api.post<LoginResponse>('/auth/login', data);
    return res.data;
  },

  async register(data: RegisterRequest): Promise<UserResponse> {
    const res = await api.post<UserResponse>('/auth/register', data);
    return res.data;
  },

  async forgotPassword(email: string): Promise<ForgotPasswordResponse> {
    const res = await api.post<ForgotPasswordResponse>('/auth/forgot-password', { email });
    return res.data;
  },

  async resetPassword(token: string, novaSenha: string): Promise<ResetPasswordResponse> {
    const res = await api.post<ResetPasswordResponse>('/auth/reset-password', {
      token,
      novaSenha,
    });
    return res.data;
  },
};

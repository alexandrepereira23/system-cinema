import api from './api';
import type { LoginRequest, LoginResponse, RegisterRequest, User } from '../types/auth';

export const authService = {
  login: (data: LoginRequest) =>
    api.post<LoginResponse>('/auth/login', data).then((r) => r.data),

  register: (data: RegisterRequest) =>
    api.post<User>('/auth/register', data).then((r) => r.data),
};

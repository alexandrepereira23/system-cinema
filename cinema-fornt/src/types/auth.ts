export type Role = 'FUNCIONARIO' | 'CLIENTE';

export interface User {
  id: number;
  nome: string;
  email: string;
  role: Role;
  dataCriacao: string;
}

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse {
  access_token: string;
}

export interface RegisterRequest {
  nome: string;
  email: string;
  senha: string;
  role?: Role;
}

export interface JwtPayload {
  sub: number;
  email: string;
  role: Role;
  iat: number;
  exp: number;
}

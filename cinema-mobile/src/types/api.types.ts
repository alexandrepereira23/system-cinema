// src/types/api.types.ts

export type Role = 'FUNCIONARIO' | 'CLIENTE';

// ─── Auth ───────────────────────────────────────────────────────────────────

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

export interface UserResponse {
  id: number;
  nome: string;
  email: string;
  role: Role;
  dataCriacao: string;
}

export interface ForgotPasswordResponse {
  message: string;
  resetToken: string;
  expiraEm: string;
}

export interface ResetPasswordResponse {
  message: string;
}

// ─── JWT Payload ─────────────────────────────────────────────────────────────

export interface JwtPayload {
  sub: number;
  email: string;
  role: Role;
  iat: number;
  exp: number;
}

export interface AuthUser {
  id: number;
  email: string;
  role: Role;
  nome?: string;
}

// ─── Genero ──────────────────────────────────────────────────────────────────

export interface Genero {
  id: number;
  nome: string;
}

// ─── Filme ───────────────────────────────────────────────────────────────────

export interface Filme {
  id: number;
  titulo: string;
  sinopse: string | null;
  classificacaoEtaria: string;
  duracao: number;
  elenco: string | null;
  dataInicioExibicao: string | null;
  dataFinalExibicao: string | null;
  generoId: number;
  genero?: Genero;
}

// ─── Sala ────────────────────────────────────────────────────────────────────

export interface Sala {
  id: number;
  numero: number;
  capacidade: number;
  poltronas: number[];
}

export interface AssentosResponse {
  capacidade: number;
  poltronas: number[];
  ocupadas: number[];
}

// ─── Sessao ──────────────────────────────────────────────────────────────────

export interface Sessao {
  id: number;
  horarioExibicao: string;
  filmeId: number;
  salaId: number;
  valorIngresso: number;
  filme?: Filme;
  sala?: Sala;
}

// ─── Ingresso ────────────────────────────────────────────────────────────────

export type TipoIngresso = 'Inteira' | 'Meia';

export interface Ingresso {
  id: number;
  valorInteira: number;
  valorMeia: number;
  tipo: TipoIngresso;
  valorPago: number;
  poltrona: number | null;
  sessaoId: number;
  usuarioId: number;
  sessao?: Sessao;
}

export interface CreateIngressoRequest {
  sessaoId: number;
  tipo: TipoIngresso;
  valorInteira: number;
  valorMeia: number;
  quantidade?: number;
  poltrona?: number;
}

// ─── Lanche ──────────────────────────────────────────────────────────────────

export type TipoLanche = 'Lanche' | 'Combo';

export interface Lanche {
  id: number;
  nome: string;
  descricao: string;
  tipo: TipoLanche;
  valorUnitario: number;
  subtotal: number;
}

// ─── Pedido ──────────────────────────────────────────────────────────────────

export interface LancheItemRequest {
  lancheId: number;
  quantidade: number;
}

export interface CreatePedidoRequest {
  ingressoIds: number[];
  lanches?: LancheItemRequest[];
}

export interface PedidoIngresso {
  pedidoId: number;
  ingressoId: number;
  ingresso?: Ingresso;
}

export interface PedidoLanche {
  pedidoId: number;
  lancheId: number;
  quantidade: number;
  lanche?: Lanche;
}

export interface Pedido {
  id: number;
  qtdMeia: number;
  valorTotal: number;
  dataHora: string;
  usuarioId: number;
  ingressos: PedidoIngresso[];
  lanches: PedidoLanche[];
}

// ─── Erro da API ─────────────────────────────────────────────────────────────

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}

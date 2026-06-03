import type { Sessao } from './sessao';

export interface Ingresso {
  id: number;
  sessaoId: number;
  tipo: 'Inteira' | 'Meia';
  valorInteira: number;
  valorMeia: number;
  valorPago: number;
  usuarioId: number;
  sessao?: Sessao;
}

export interface CreateIngressoDto {
  sessaoId: number;
  tipo: 'Inteira' | 'Meia';
  valorInteira: number;
  valorMeia: number;
  quantidade: number;
}

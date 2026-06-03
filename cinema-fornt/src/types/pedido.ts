import type { Ingresso } from './ingresso';
import type { LancheCombo } from './lanche';

export interface PedidoIngresso {
  pedidoId: number;
  ingressoId: number;
  ingresso?: Ingresso;
}

export interface PedidoLanche {
  pedidoId: number;
  lancheId: number;
  quantidade: number;
  lanche?: LancheCombo;
}

export interface Pedido {
  id: number;
  qtdMeia: number;
  valorTotal: number;
  dataHora: string;
  usuarioId: number;
  ingressos?: PedidoIngresso[];
  lanches?: PedidoLanche[];
}

export interface LancheItemDto {
  lancheId: number;
  quantidade: number;
}

export interface CreatePedidoDto {
  ingressoIds: number[];
  lanches?: LancheItemDto[];
}

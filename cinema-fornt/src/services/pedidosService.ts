import api from './api';
import type { Pedido, CreatePedidoDto } from '../types/pedido';

export const pedidosService = {
  findAll: () => api.get<Pedido[]>('/pedidos').then((r) => r.data),
  findOne: (id: number) => api.get<Pedido>(`/pedidos/${id}`).then((r) => r.data),
  create: (data: CreatePedidoDto) =>
    api.post<Pedido>('/pedidos', data).then((r) => r.data),
};

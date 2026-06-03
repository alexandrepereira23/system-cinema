// src/services/pedidos.service.ts
import { CreatePedidoRequest, Pedido } from '../types/api.types';
import api from './api';

export const pedidosService = {
  async create(data: CreatePedidoRequest): Promise<Pedido> {
    const res = await api.post<Pedido>('/pedidos', data);
    return res.data;
  },

  async findAll(): Promise<Pedido[]> {
    const res = await api.get<Pedido[]>('/pedidos');
    return res.data;
  },

  async findOne(id: number): Promise<Pedido | null> {
    const res = await api.get<Pedido | null>(`/pedidos/${id}`);
    return res.data;
  },
};

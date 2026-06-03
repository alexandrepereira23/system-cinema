// src/services/sessoes.service.ts
import { AssentosResponse, Sessao } from '../types/api.types';
import api from './api';

export const sessoesService = {
  async findAll(filmeId?: number): Promise<Sessao[]> {
    const params = filmeId ? { filmeId } : undefined;
    const res = await api.get<Sessao[]>('/sessoes', { params });
    return res.data;
  },

  async findOne(id: number): Promise<Sessao> {
    const res = await api.get<Sessao>(`/sessoes/${id}`);
    return res.data;
  },

  async findAssentos(id: number): Promise<AssentosResponse> {
    const res = await api.get<AssentosResponse>(`/sessoes/${id}/assentos`);
    return res.data;
  },
};

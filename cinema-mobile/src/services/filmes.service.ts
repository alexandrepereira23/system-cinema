// src/services/filmes.service.ts
import { Filme } from '../types/api.types';
import api from './api';

export const filmesService = {
  async findAll(): Promise<Filme[]> {
    const res = await api.get<Filme[]>('/filmes');
    return res.data;
  },

  async findOne(id: number): Promise<Filme> {
    const res = await api.get<Filme>(`/filmes/${id}`);
    return res.data;
  },
};

// src/services/lanches.service.ts
import { Lanche } from '../types/api.types';
import api from './api';

export const lanchesService = {
  async findAll(): Promise<Lanche[]> {
    const res = await api.get<Lanche[]>('/lanches');
    return res.data;
  },

  async findOne(id: number): Promise<Lanche> {
    const res = await api.get<Lanche>(`/lanches/${id}`);
    return res.data;
  },
};

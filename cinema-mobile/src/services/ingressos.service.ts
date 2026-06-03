// src/services/ingressos.service.ts
import { CreateIngressoRequest, Ingresso } from '../types/api.types';
import api from './api';

export const ingressosService = {
  async create(data: CreateIngressoRequest): Promise<Ingresso[]> {
    const res = await api.post<Ingresso[]>('/ingressos', data);
    return res.data;
  },

  async findAll(): Promise<Ingresso[]> {
    const res = await api.get<Ingresso[]>('/ingressos');
    return res.data;
  },

  async findOne(id: number): Promise<Ingresso | null> {
    const res = await api.get<Ingresso | null>(`/ingressos/${id}`);
    return res.data;
  },
};

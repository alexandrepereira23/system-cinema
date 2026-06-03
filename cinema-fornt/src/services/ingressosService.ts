import api from './api';
import type { Ingresso, CreateIngressoDto } from '../types/ingresso';

export const ingressosService = {
  findAll: () => api.get<Ingresso[]>('/ingressos').then((r) => r.data),
  findOne: (id: number) => api.get<Ingresso>(`/ingressos/${id}`).then((r) => r.data),
  create: (data: CreateIngressoDto) =>
    api.post<Ingresso>('/ingressos', data).then((r) => r.data),
};

import api from './api';
import type { Sessao, CreateSessaoDto, UpdateSessaoDto } from '../types/sessao';

export const sessoesService = {
  findAll: () => api.get<Sessao[]>('/sessoes').then((r) => r.data),
  findOne: (id: number) => api.get<Sessao>(`/sessoes/${id}`).then((r) => r.data),
  create: (data: CreateSessaoDto) => api.post<Sessao>('/sessoes', data).then((r) => r.data),
  update: (id: number, data: UpdateSessaoDto) =>
    api.patch<Sessao>(`/sessoes/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/sessoes/${id}`).then((r) => r.data),
};

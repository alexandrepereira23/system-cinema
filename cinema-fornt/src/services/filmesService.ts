import api from './api';
import type { Filme, CreateFilmeDto, UpdateFilmeDto } from '../types/filme';

export const filmesService = {
  findAll: () => api.get<Filme[]>('/filmes').then((r) => r.data),
  findOne: (id: number) => api.get<Filme>(`/filmes/${id}`).then((r) => r.data),
  create: (data: CreateFilmeDto) => api.post<Filme>('/filmes', data).then((r) => r.data),
  update: (id: number, data: UpdateFilmeDto) =>
    api.patch<Filme>(`/filmes/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/filmes/${id}`).then((r) => r.data),
};

import api from './api';
import type { LancheCombo, CreateLancheDto, UpdateLancheDto } from '../types/lanche';

export const lanchesService = {
  findAll: () => api.get<LancheCombo[]>('/lanches').then((r) => r.data),
  findOne: (id: number) => api.get<LancheCombo>(`/lanches/${id}`).then((r) => r.data),
  create: (data: CreateLancheDto) =>
    api.post<LancheCombo>('/lanches', data).then((r) => r.data),
  update: (id: number, data: UpdateLancheDto) =>
    api.patch<LancheCombo>(`/lanches/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/lanches/${id}`).then((r) => r.data),
};

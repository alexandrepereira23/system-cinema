import api from './api';
import type { Sala, CreateSalaDto, UpdateSalaDto } from '../types/sala';

export const salasService = {
  findAll: () => api.get<Sala[]>('/salas').then((r) => r.data),
  findOne: (id: number) => api.get<Sala>(`/salas/${id}`).then((r) => r.data),
  create: (data: CreateSalaDto) => api.post<Sala>('/salas', data).then((r) => r.data),
  update: (id: number, data: UpdateSalaDto) =>
    api.patch<Sala>(`/salas/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/salas/${id}`).then((r) => r.data),
};

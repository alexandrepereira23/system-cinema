import api from './api';
import type { Genero, CreateGeneroDto, UpdateGeneroDto } from '../types/genero';

export const generosService = {
  findAll: () => api.get<Genero[]>('/generos').then((r) => r.data),
  findOne: (id: number) => api.get<Genero>(`/generos/${id}`).then((r) => r.data),
  create: (data: CreateGeneroDto) => api.post<Genero>('/generos', data).then((r) => r.data),
  update: (id: number, data: UpdateGeneroDto) =>
    api.patch<Genero>(`/generos/${id}`, data).then((r) => r.data),
  remove: (id: number) => api.delete(`/generos/${id}`).then((r) => r.data),
};

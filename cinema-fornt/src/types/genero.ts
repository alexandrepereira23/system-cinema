export interface Genero {
  id: number;
  nome: string;
}

export interface CreateGeneroDto {
  nome: string;
}

export type UpdateGeneroDto = Partial<CreateGeneroDto>;

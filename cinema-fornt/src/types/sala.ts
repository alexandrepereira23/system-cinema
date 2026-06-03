export interface Sala {
  id: number;
  numero: number;
  capacidade: number;
  poltronas: number[];
}

export interface CreateSalaDto {
  numero: number;
  capacidade: number;
  poltronas?: number[];
}

export type UpdateSalaDto = Partial<CreateSalaDto>;

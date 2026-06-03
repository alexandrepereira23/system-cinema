import type { Genero } from './genero';

export interface Filme {
  id: number;
  titulo: string;
  sinopse?: string;
  classificacaoEtaria: string;
  duracao: number;
  elenco?: string;
  generoId: number;
  genero?: Genero;
  dataInicioExibicao?: string;
  dataFinalExibicao?: string;
}

export interface CreateFilmeDto {
  titulo: string;
  sinopse?: string;
  classificacaoEtaria: string;
  duracao: number;
  elenco?: string;
  generoId: number;
  dataInicioExibicao?: string;
  dataFinalExibicao?: string;
}

export type UpdateFilmeDto = Partial<CreateFilmeDto>;

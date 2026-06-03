import type { Filme } from './filme';
import type { Sala } from './sala';

export interface Sessao {
  id: number;
  horarioExibicao: string;
  valorIngresso: number;
  filmeId: number;
  salaId: number;
  filme?: Filme;
  sala?: Sala;
}

export interface CreateSessaoDto {
  horarioExibicao: string;
  filmeId: number;
  salaId: number;
  valorIngresso: number;
}

export type UpdateSessaoDto = Partial<CreateSessaoDto>;

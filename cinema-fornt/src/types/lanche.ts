export interface LancheCombo {
  id: number;
  nome: string;
  descricao: string;
  tipo: 'Lanche' | 'Combo';
  valorUnitario: number;
  subtotal?: number;
}

export interface CreateLancheDto {
  nome: string;
  descricao: string;
  tipo: 'Lanche' | 'Combo';
  valorUnitario: number;
}

export type UpdateLancheDto = Partial<CreateLancheDto>;

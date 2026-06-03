// src/lanches/dto/create-lanche.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateLancheDto {
  @ApiProperty({ example: 'Combo Pipoca Grande' })
  @IsString() @IsNotEmpty()
  nome: string;

  @ApiProperty({ example: 'Pipoca grande + refrigerante 500ml' })
  @IsString() @IsNotEmpty()
  descricao: string;

  @ApiProperty({ example: 'Lanche', enum: ['Lanche', 'Combo'], required: false })
  @IsOptional()
  @IsIn(['Lanche', 'Combo'])
  tipo?: string;

  @ApiProperty({ example: 29.90 })
  @IsNumber() @Min(0)
  valorUnitario: number;
}

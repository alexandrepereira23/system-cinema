// src/salas/dto/create-sala.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsInt, IsOptional, Min } from 'class-validator';

export class CreateSalaDto {
  @ApiProperty({ example: 1, description: 'Numero da sala (unico)' })
  @IsInt() @Min(1)
  numero: number;

  @ApiProperty({ example: 150, description: 'Capacidade maxima de assentos' })
  @IsInt() @Min(1)
  capacidade: number;

  @ApiProperty({ example: [1, 2, 3, 4, 5], description: 'Lista de numeros das poltronas', required: false })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  poltronas?: number[];
}

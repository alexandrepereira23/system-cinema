// src/sessoes/dto/create-sessao.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNumber, Min } from 'class-validator';

export class CreateSessaoDto {
  @ApiProperty({ example: '2024-07-20T19:30:00.000Z' })
  @IsDateString()
  horarioExibicao: string;

  @ApiProperty({ example: 1, description: 'ID do filme' })
  @IsInt()
  filmeId: number;

  @ApiProperty({ example: 1, description: 'ID da sala' })
  @IsInt()
  salaId: number;

  @ApiProperty({ example: 25.90, description: 'Valor do ingresso inteiro' })
  @IsNumber() @Min(0)
  valorIngresso: number;
}

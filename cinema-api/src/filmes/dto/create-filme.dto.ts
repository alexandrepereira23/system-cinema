// src/filmes/dto/create-filme.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateFilmeDto {
  @ApiProperty({ example: 'Oppenheimer' })
  @IsString() @IsNotEmpty()
  titulo: string;

  @ApiProperty({ example: 'Sinopse do filme', required: false })
  @IsString() @IsOptional()
  sinopse?: string;

  @ApiProperty({ example: '14' })
  @IsString() @IsNotEmpty()
  classificacaoEtaria: string;

  @ApiProperty({ example: 180, description: 'Duracao em minutos' })
  @IsInt() @Min(1)
  duracao: number;

  @ApiProperty({ example: 'Cillian Murphy, Matt Damon', required: false })
  @IsString() @IsOptional()
  elenco?: string;

  @ApiProperty({ example: 1, description: 'ID do genero' })
  @IsInt()
  generoId: number;

  @ApiProperty({ required: false, example: '2026-04-01' })
  @IsDateString({ strict: true }) @IsOptional()
  dataInicioExibicao?: string;

  @ApiProperty({ required: false, example: '2026-04-30' })
  @IsDateString({ strict: true }) @IsOptional()
  dataFinalExibicao?: string;
}

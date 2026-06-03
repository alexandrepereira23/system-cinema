// src/ingressos/dto/create-ingresso.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsInt, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateIngressoDto {
  @ApiProperty({ example: 1, description: 'ID da sessao' })
  @IsInt()
  sessaoId: number;

  @ApiProperty({ example: 'Inteira', enum: ['Inteira', 'Meia'] })
  @IsIn(['Inteira', 'Meia'])
  tipo: string;

  @ApiProperty({ example: 25.90 })
  @IsNumber() @Min(0)
  valorInteira: number;

  @ApiProperty({ example: 12.95 })
  @IsNumber() @Min(0)
  valorMeia: number;

  @ApiProperty({ example: 1, description: 'Quantidade de ingressos (ignorado se poltrona for informada)', required: false, default: 1 })
  @IsOptional()
  @IsInt()
  @Min(1)
  quantidade?: number;

  @ApiProperty({ example: 12, description: 'Numero da poltrona escolhida', required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  poltrona?: number;
}

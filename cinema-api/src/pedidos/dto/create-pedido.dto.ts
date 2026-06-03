// src/pedidos/dto/create-pedido.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsInt, IsOptional, Min, ValidateNested } from 'class-validator';

export class LancheItemDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  lancheId: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  quantidade: number;
}

export class CreatePedidoDto {
  @ApiProperty({ example: [1, 2], description: 'IDs dos ingressos' })
  @IsArray()
  @IsInt({ each: true })
  ingressoIds: number[];

  @ApiProperty({ type: [LancheItemDto], required: false })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LancheItemDto)
  lanches?: LancheItemDto[];
}

import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateGeneroDto {
  @ApiProperty({ example: 'Acao', description: 'Nome do genero (unico)' })
  @IsString()
  @IsNotEmpty()
  nome: string;
}

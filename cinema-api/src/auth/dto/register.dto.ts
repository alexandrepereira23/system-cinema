import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { Role } from '../enums/role.enum';

export class RegisterDto {
  @ApiProperty({ example: 'Maria Silva', description: 'Nome completo do usuario' })
  @IsString()
  @IsNotEmpty()
  nome: string;

  @ApiProperty({ example: 'maria@email.com', description: 'Email unico do usuario' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'senha123', description: 'Senha (minimo 6 caracteres)' })
  @IsString()
  @MinLength(6)
  senha: string;

  @ApiPropertyOptional({ enum: Role, default: Role.CLIENTE, description: 'Perfil de acesso' })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;
}

// src/generos/generos.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateGeneroDto } from './dto/create-genero.dto';
import { UpdateGeneroDto } from './dto/update-genero.dto';
import { GenerosService } from './generos.service';

@ApiTags('generos')
@Controller('generos')
export class GenerosController {
  constructor(private readonly generosService: GenerosService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar novo genero [FUNCIONARIO]' })
  @ApiResponse({ status: 201, description: 'Genero criado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados invalidos.' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  create(@Body() dto: CreateGeneroDto) {
    return this.generosService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os generos [PUBLICO]' })
  findAll() { return this.generosService.findAll(); }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar genero por ID [PUBLICO]' })
  findOne(@Param('id') id: string) { return this.generosService.findOne(+id); }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar genero [FUNCIONARIO]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  update(@Param('id') id: string, @Body() dto: UpdateGeneroDto) {
    return this.generosService.update(+id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remover genero [FUNCIONARIO]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  remove(@Param('id') id: string) { return this.generosService.remove(+id); }
}

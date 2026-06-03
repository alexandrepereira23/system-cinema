// src/filmes/filmes.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateFilmeDto } from './dto/create-filme.dto';
import { UpdateFilmeDto } from './dto/update-filme.dto';
import { FilmesService } from './filmes.service';

@ApiTags('filmes')
@Controller('filmes')
export class FilmesController {
  constructor(private readonly filmesService: FilmesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar novo filme [FUNCIONARIO]' })
  @ApiResponse({ status: 201, description: 'Filme criado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados invalidos.' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  create(@Body() dto: CreateFilmeDto) {
    return this.filmesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todos os filmes [PUBLICO]' })
  findAll() { return this.filmesService.findAll(); }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar filme por ID [PUBLICO]' })
  findOne(@Param('id', ParseIntPipe) id: number) { return this.filmesService.findOne(id); }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar filme [FUNCIONARIO]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateFilmeDto) {
    return this.filmesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remover filme [FUNCIONARIO]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  remove(@Param('id', ParseIntPipe) id: number) { return this.filmesService.remove(id); }
}

// src/sessoes/sessoes.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateSessaoDto } from './dto/create-sessoe.dto';
import { UpdateSessaoDto } from './dto/update-sessoe.dto';
import { SessoesService } from './sessoes.service';

@ApiTags('sessoes')
@Controller('sessoes')
export class SessoesController {
  constructor(private readonly sessoesService: SessoesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar nova sessao [FUNCIONARIO]' })
  @ApiResponse({ status: 201, description: 'Sessao criada com sucesso.' })
  @ApiResponse({ status: 400, description: 'Conflito de horario ou dados invalidos.' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  create(@Body() dto: CreateSessaoDto) {
    return this.sessoesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas as sessoes [PUBLICO] — filmeId opcional como query param' })
  findAll(@Query('filmeId') filmeId?: string) {
    return this.sessoesService.findAll(filmeId ? Number(filmeId) : undefined);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Buscar sessao por ID [PUBLICO]' })
  findOne(@Param('id', ParseIntPipe) id: number) { return this.sessoesService.findOne(id); }

  @Get(':id/assentos')
  @ApiOperation({ summary: 'Listar assentos da sessao com status de ocupacao [PUBLICO]' })
  @ApiResponse({ status: 200, description: 'Retorna poltronas disponíveis e ocupadas.' })
  findAssentos(@Param('id', ParseIntPipe) id: number) {
    return this.sessoesService.findAssentos(id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar sessao [FUNCIONARIO]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSessaoDto) {
    return this.sessoesService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remover sessao [FUNCIONARIO]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  remove(@Param('id', ParseIntPipe) id: number) { return this.sessoesService.remove(id); }
}

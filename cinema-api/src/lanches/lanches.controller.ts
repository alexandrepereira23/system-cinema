// src/lanches/lanches.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateLancheDto } from './dto/create-lanch.dto';
import { UpdateLancheDto } from './dto/update-lanch.dto';
import { LanchesService } from './lanches.service';

@ApiTags('lanches')
@Controller('lanches')
export class LanchesController {
  constructor(private readonly lanchesService: LanchesService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar novo lanche/combo [FUNCIONARIO]' })
  @ApiResponse({ status: 201, description: 'Lanche criado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados invalidos.' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  create(@Body() dto: CreateLancheDto) {
    return this.lanchesService.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar todos os lanches/combos [FUNCIONARIO | CLIENTE]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  findAll() { return this.lanchesService.findAll(); }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Buscar lanche por ID [FUNCIONARIO | CLIENTE]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  findOne(@Param('id') id: string) { return this.lanchesService.findOne(+id); }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar lanche [FUNCIONARIO]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  update(@Param('id') id: string, @Body() dto: UpdateLancheDto) {
    return this.lanchesService.update(+id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remover lanche [FUNCIONARIO]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  remove(@Param('id') id: string) { return this.lanchesService.remove(+id); }
}

// src/salas/salas.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateSalaDto } from './dto/create-sala.dto';
import { UpdateSalaDto } from './dto/update-sala.dto';
import { SalasService } from './salas.service';

@ApiTags('salas')
@Controller('salas')
export class SalasController {
  constructor(private readonly salasService: SalasService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar nova sala [FUNCIONARIO]' })
  @ApiResponse({ status: 201, description: 'Sala criada com sucesso.' })
  @ApiResponse({ status: 400, description: 'Dados invalidos.' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  create(@Body() dto: CreateSalaDto) {
    return this.salasService.create(dto);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar todas as salas [FUNCIONARIO | CLIENTE]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  findAll() { return this.salasService.findAll(); }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Buscar sala por ID [FUNCIONARIO | CLIENTE]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  findOne(@Param('id') id: string) { return this.salasService.findOne(+id); }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Atualizar sala [FUNCIONARIO]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  update(@Param('id') id: string, @Body() dto: UpdateSalaDto) {
    return this.salasService.update(+id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.FUNCIONARIO)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Remover sala [FUNCIONARIO]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  remove(@Param('id') id: string) { return this.salasService.remove(+id); }
}

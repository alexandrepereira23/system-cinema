// src/ingressos/ingressos.controller.ts
import { Controller, Get, Post, Body, Param, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateIngressoDto } from './dto/create-ingresso.dto';
import { IngressosService } from './ingressos.service';

@ApiTags('ingressos')
@Controller('ingressos')
export class IngressosController {
  constructor(private readonly ingressosService: IngressosService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.CLIENTE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar ingresso [CLIENTE]' })
  @ApiResponse({ status: 201, description: 'Ingresso criado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Capacidade esgotada ou dados invalidos.' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  create(@Body() dto: CreateIngressoDto, @Req() req: any) {
    return this.ingressosService.create(dto, req.user.id);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar ingressos [FUNCIONARIO: todos | CLIENTE: apenas os seus]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  findAll(@Req() req: any) { return this.ingressosService.findAll(req.user); }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Buscar ingresso por ID [FUNCIONARIO: qualquer | CLIENTE: apenas o seu]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  findOne(@Param('id') id: string, @Req() req: any) {
    return this.ingressosService.findOne(+id, req.user);
  }
}

// src/pedidos/pedidos.controller.ts
import { Controller, Get, Post, Body, Param, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/role.enum';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreatePedidoDto } from './dto/create-pedido.dto';
import { PedidosService } from './pedidos.service';

@ApiTags('pedidos')
@Controller('pedidos')
export class PedidosController {
  constructor(private readonly pedidosService: PedidosService) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.CLIENTE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Criar pedido [CLIENTE]' })
  @ApiResponse({ status: 201, description: 'Pedido criado com sucesso.' })
  @ApiResponse({ status: 400, description: 'Ingresso ou lanche nao encontrado.' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  @ApiResponse({ status: 403, description: 'Sem permissao.' })
  create(@Body() dto: CreatePedidoDto, @Req() req: any) {
    return this.pedidosService.create(dto, req.user.id);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar pedidos [FUNCIONARIO: todos | CLIENTE: apenas os seus]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  findAll(@Req() req: any) { return this.pedidosService.findAll(req.user); }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Buscar pedido por ID [FUNCIONARIO: qualquer | CLIENTE: apenas o seu]' })
  @ApiResponse({ status: 401, description: 'Nao autenticado.' })
  findOne(@Param('id') id: string, @Req() req: any) {
    return this.pedidosService.findOne(+id, req.user);
  }
}

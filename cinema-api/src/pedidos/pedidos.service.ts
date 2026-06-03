// src/pedidos/pedidos.service.ts
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePedidoDto } from './dto/create-pedido.dto';

@Injectable()
export class PedidosService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreatePedidoDto, usuarioId: number) {
    const ingressos = await this.prisma.ingresso.findMany({
      where: { id: { in: dto.ingressoIds } },
    });
    if (ingressos.length !== dto.ingressoIds.length)
      throw new BadRequestException('Um ou mais ingressos nao encontrados.');

    const lancheItems = dto.lanches ?? [];
    const lanches = lancheItems.length
      ? await this.prisma.lancheCombo.findMany({
          where: { id: { in: lancheItems.map((l) => l.lancheId) } },
        })
      : [];

    // Calculo automatico do total considerando quantidade de lanches
    const totalIngressos = ingressos.reduce((s, i) => s + Number(i.valorPago), 0);
    const totalLanches = lancheItems.reduce((s, item) => {
      const lanche = lanches.find((l) => l.id === item.lancheId);
      return s + (lanche ? Number(lanche.valorUnitario) * item.quantidade : 0);
    }, 0);
    const valorTotal = Math.round((totalIngressos + totalLanches) * 100) / 100;

    const qtdMeia = ingressos.filter((i) => i.tipo === 'Meia').length;

    return this.prisma.pedido.create({
      data: {
        qtdMeia,
        valorTotal,
        usuarioId,
        ingressos: {
          create: dto.ingressoIds.map((id) => ({ ingressoId: id })),
        },
        lanches: lancheItems.length
          ? { create: lancheItems.map((item) => ({ lancheId: item.lancheId, quantidade: item.quantidade })) }
          : undefined,
      },
      include: { ingressos: true, lanches: true },
    });
  }

  findAll(user: { id: number; role: string }) {
    const where = user.role === 'CLIENTE' ? { usuarioId: user.id } : {};
    return this.prisma.pedido.findMany({
      where,
      include: { ingressos: { include: { ingresso: true } }, lanches: { include: { lanche: true } } },
    });
  }

  findOne(id: number, user: { id: number; role: string }) {
    const where =
      user.role === 'CLIENTE' ? { id, usuarioId: user.id } : { id };
    return this.prisma.pedido.findFirst({
      where,
      include: { ingressos: { include: { ingresso: true } }, lanches: { include: { lanche: true } } },
    });
  }
}

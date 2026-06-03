// src/ingressos/ingressos.service.ts
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateIngressoDto } from './dto/create-ingresso.dto';

@Injectable()
export class IngressosService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateIngressoDto, usuarioId: number) {
    const sessao = await this.prisma.sessao.findUnique({
      where: { id: dto.sessaoId },
      include: { sala: true, ingressos: true },
    });
    if (!sessao) throw new BadRequestException('Sessao nao encontrada.');

    // Se uma poltrona foi informada, criar exatamente um ingresso com validação de assento
    if (dto.poltrona !== undefined) {
      // Verifica se a poltrona pertence a esta sala
      if (!sessao.sala.poltronas.includes(dto.poltrona)) {
        throw new BadRequestException(
          `Poltrona ${dto.poltrona} nao existe nesta sala.`,
        );
      }

      // Verifica se a poltrona já está ocupada nesta sessão
      const poltronaOcupada = sessao.ingressos.some(
        (i: any) => i.poltrona === dto.poltrona,
      );
      if (poltronaOcupada) {
        throw new BadRequestException(
          `Poltrona ${dto.poltrona} ja esta ocupada nesta sessao.`,
        );
      }

      const valorPago = dto.tipo === 'Meia' ? dto.valorMeia : dto.valorInteira;
      return [
        await this.prisma.ingresso.create({
          data: {
            sessaoId: dto.sessaoId,
            tipo: dto.tipo,
            valorInteira: dto.valorInteira,
            valorMeia: dto.valorMeia,
            valorPago,
            poltrona: dto.poltrona,
            usuarioId,
          },
        }),
      ];
    }

    // Sem poltrona: comportamento original por quantidade
    const quantidade = dto.quantidade ?? 1;
    if (sessao.ingressos.length + quantidade > sessao.sala.capacidade) {
      const disponivel = sessao.sala.capacidade - sessao.ingressos.length;
      throw new BadRequestException(
        disponivel === 0
          ? 'Capacidade da sala esgotada para esta sessao.'
          : `Apenas ${disponivel} ingresso${disponivel !== 1 ? 's' : ''} disponivel${disponivel !== 1 ? 'is' : ''} para esta sessao.`,
      );
    }

    const valorPago = dto.tipo === 'Meia' ? dto.valorMeia : dto.valorInteira;
    const data = {
      sessaoId: dto.sessaoId,
      tipo: dto.tipo,
      valorInteira: dto.valorInteira,
      valorMeia: dto.valorMeia,
      valorPago,
      usuarioId,
    };

    return this.prisma.$transaction(
      Array.from({ length: quantidade }, () => this.prisma.ingresso.create({ data })),
    );
  }

  findAll(user: { id: number; role: string }) {
    const where = user.role === 'CLIENTE' ? { usuarioId: user.id } : {};
    return this.prisma.ingresso.findMany({ where, include: { sessao: true } });
  }

  findOne(id: number, user: { id: number; role: string }) {
    const where =
      user.role === 'CLIENTE' ? { id, usuarioId: user.id } : { id };
    return this.prisma.ingresso.findFirst({ where, include: { sessao: true } });
  }
}

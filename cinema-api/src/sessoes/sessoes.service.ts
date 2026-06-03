// src/sessoes/sessoes.service.ts
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSessaoDto } from './dto/create-sessoe.dto';
import { UpdateSessaoDto } from './dto/update-sessoe.dto';

@Injectable()
export class SessoesService {
  constructor(private prisma: PrismaService) {}

  private async validarConflito(dto: CreateSessaoDto, excludeId?: number) {
    const filme = await this.prisma.filme.findUnique({ where: { id: dto.filmeId } });
    if (!filme) throw new BadRequestException('Filme nao encontrado.');

    const horario = new Date(dto.horarioExibicao);

    if (filme.dataInicioExibicao && horario < filme.dataInicioExibicao)
      throw new BadRequestException(
        `O horário da sessão é anterior ao início de exibição do filme (${filme.dataInicioExibicao.toISOString().slice(0, 10)}).`
      );

    if (filme.dataFinalExibicao) {
      const fimSessao = new Date(horario.getTime() + filme.duracao * 60000);
      if (fimSessao > new Date(filme.dataFinalExibicao.getTime() + 86400000))
        throw new BadRequestException(
          `A sessão ultrapassa a data final de exibição do filme (${filme.dataFinalExibicao.toISOString().slice(0, 10)}).`
        );
    }

    const fim = new Date(horario.getTime() + filme.duracao * 60000);

    const conflito = await this.prisma.sessao.findFirst({
      where: {
        salaId: dto.salaId,
        id: excludeId ? { not: excludeId } : undefined,
        AND: [
          { horarioExibicao: { lt: fim } },
        ],
      },
      include: { filme: true },
    });

    if (conflito) {
      const fimConflito = new Date(
        conflito.horarioExibicao.getTime() + conflito.filme.duracao * 60000
      );
      if (fimConflito > horario) {
        throw new BadRequestException(
          'Conflito de horario: a sala ja possui sessao nesse periodo.'
        );
      }
    }
  }

  async create(dto: CreateSessaoDto) {
    await this.validarConflito(dto);
    return this.prisma.sessao.create({
      data: { ...dto, horarioExibicao: new Date(dto.horarioExibicao) },
    });
  }

  findAll(filmeId?: number) {
    return this.prisma.sessao.findMany({
      where: filmeId ? { filmeId } : undefined,
      include: { filme: true, sala: true },
    });
  }
  findOne(id: number) {
    return this.prisma.sessao.findUnique({
      where: { id }, include: { filme: true, sala: true },
    });
  }

  async update(id: number, dto: UpdateSessaoDto) {
    const atual = await this.prisma.sessao.findUnique({ where: { id } });
    const merged = { ...atual, ...dto } as CreateSessaoDto;
    await this.validarConflito(merged, id);
    return this.prisma.sessao.update({
      where: { id },
      data: dto.horarioExibicao
        ? { ...dto, horarioExibicao: new Date(dto.horarioExibicao) }
        : dto,
    });
  }

  remove(id: number) { return this.prisma.sessao.delete({ where: { id } }); }

  async findAssentos(id: number) {
    const sessao = await this.prisma.sessao.findUnique({
      where: { id },
      include: { sala: true },
    });

    if (!sessao) throw new Error('Sessão não encontrada.');

    const ingressosOcupados = await this.prisma.ingresso.findMany({
      where: { sessaoId: id, poltrona: { not: null } },
      select: { poltrona: true },
    });

    const ocupadas = ingressosOcupados
      .map((i) => i.poltrona)
      .filter((p): p is number => p !== null);

    return {
      capacidade: sessao.sala.capacidade,
      poltronas: sessao.sala.poltronas,
      ocupadas,
    };
  }
}

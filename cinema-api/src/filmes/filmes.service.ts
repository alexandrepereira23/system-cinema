// src/filmes/filmes.service.ts
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFilmeDto } from './dto/create-filme.dto';
import { UpdateFilmeDto } from './dto/update-filme.dto';

@Injectable()
export class FilmesService {
  constructor(private prisma: PrismaService) {}

  private validarDatas(dataInicio?: string, dataFinal?: string) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    if (dataInicio && new Date(dataInicio) < hoje)
      throw new BadRequestException('dataInicioExibicao não pode ser uma data passada.');

    if (dataFinal && new Date(dataFinal) < hoje)
      throw new BadRequestException('dataFinalExibicao não pode ser uma data passada.');

    if (dataInicio && dataFinal && new Date(dataFinal) < new Date(dataInicio))
      throw new BadRequestException('dataFinalExibicao deve ser maior ou igual a dataInicioExibicao.');
  }

  create(dto: CreateFilmeDto) {
    this.validarDatas(dto.dataInicioExibicao, dto.dataFinalExibicao);
    return this.prisma.filme.create({
      data: {
        ...dto,
        dataInicioExibicao: dto.dataInicioExibicao ? new Date(dto.dataInicioExibicao) : undefined,
        dataFinalExibicao: dto.dataFinalExibicao ? new Date(dto.dataFinalExibicao) : undefined,
      },
    });
  }
  // Popula o genero associado ao filme
  findAll() {
    return this.prisma.filme.findMany({ include: { genero: true } });
  }
  findOne(id: number) {
    return this.prisma.filme.findUnique({ where: { id }, include: { genero: true } });
  }
  update(id: number, dto: UpdateFilmeDto) {
    this.validarDatas(dto.dataInicioExibicao, dto.dataFinalExibicao);
    return this.prisma.filme.update({
      where: { id },
      data: {
        ...dto,
        dataInicioExibicao: dto.dataInicioExibicao ? new Date(dto.dataInicioExibicao) : undefined,
        dataFinalExibicao: dto.dataFinalExibicao ? new Date(dto.dataFinalExibicao) : undefined,
      },
    });
  }
  remove(id: number) { return this.prisma.filme.delete({ where: { id } }); }
}

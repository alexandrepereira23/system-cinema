// src/lanches/lanches.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLancheDto } from './dto/create-lanch.dto';
import { UpdateLancheDto } from './dto/update-lanch.dto';

@Injectable()
export class LanchesService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateLancheDto) {
    return this.prisma.lancheCombo.create({
      data: { ...dto, tipo: dto.tipo ?? 'Lanche', subtotal: dto.valorUnitario },
    });
  }
  findAll() { return this.prisma.lancheCombo.findMany(); }
  findOne(id: number) { return this.prisma.lancheCombo.findUnique({ where: { id } }); }
  update(id: number, dto: UpdateLancheDto) {
    return this.prisma.lancheCombo.update({ where: { id }, data: dto });
  }
  remove(id: number) { return this.prisma.lancheCombo.delete({ where: { id } }); }
}

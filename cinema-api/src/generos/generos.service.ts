// src/generos/generos.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateGeneroDto } from './dto/create-genero.dto';
import { UpdateGeneroDto } from './dto/update-genero.dto';

@Injectable()
export class GenerosService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateGeneroDto) {
    return this.prisma.genero.create({ data: dto });
  }
  findAll() { return this.prisma.genero.findMany(); }
  findOne(id: number) { return this.prisma.genero.findUnique({ where: { id } }); }
  update(id: number, dto: UpdateGeneroDto) {
    return this.prisma.genero.update({ where: { id }, data: dto });
  }
  remove(id: number) { return this.prisma.genero.delete({ where: { id } }); }
}

import { Module } from '@nestjs/common';
import { FilmesService } from './filmes.service';
import { PrismaModule } from '../prisma/prisma.module';
import { FilmesController } from './filmes.controller';

@Module({
  imports: [PrismaModule],
  controllers: [FilmesController],
  providers: [FilmesService],
})
export class FilmesModule {}

import { Module } from '@nestjs/common';
import { SessoesService } from './sessoes.service';
import { PrismaModule } from '../prisma/prisma.module';
import { SessoesController } from './sessoes.controller';

@Module({
  imports: [PrismaModule],
  controllers: [SessoesController],
  providers: [SessoesService],
})
export class SessoesModule {}

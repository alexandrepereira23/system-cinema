import { Module } from '@nestjs/common';
import { IngressosService } from './ingressos.service';
import { PrismaModule } from '../prisma/prisma.module';
import { IngressosController } from './ingressos.controller';

@Module({
  imports: [PrismaModule],
  controllers: [IngressosController],
  providers: [IngressosService],
})
export class IngressosModule {}

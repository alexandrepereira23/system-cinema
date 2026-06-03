// src/main.ts
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './common/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Habilita CORS para requests do app mobile e web
  app.enableCors();

  // Ativa validacao dos DTOs globalmente
  app.useGlobalPipes(new ValidationPipe());
  app.useGlobalFilters(new HttpExceptionFilter());

  // Configuracao do Swagger com suporte a Bearer Token
  const config = new DocumentBuilder()
    .setTitle('Cinema API')
    .setDescription('Documentacao da API de Controle de Cinema com NestJS e Prisma')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('auth', 'Registro e login de usuarios')
    .addTag('generos', 'GET publico | POST/PATCH/DELETE requer FUNCIONARIO')
    .addTag('filmes', 'GET publico | POST/PATCH/DELETE requer FUNCIONARIO')
    .addTag('salas', 'GET requer autenticacao | POST/PATCH/DELETE requer FUNCIONARIO')
    .addTag('sessoes', 'GET publico | POST/PATCH/DELETE requer FUNCIONARIO')
    .addTag('ingressos', 'POST requer CLIENTE | GET requer autenticacao')
    .addTag('lanches', 'GET requer autenticacao | POST/PATCH/DELETE requer FUNCIONARIO')
    .addTag('pedidos', 'POST requer CLIENTE | GET requer autenticacao')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(3000);
  console.log('Application is running on: http://localhost:3000/api');
}
bootstrap();

# Backend — Arquitetura

## Stack

| Tecnologia | Versão | Função |
|---|---|---|
| NestJS | — | Framework principal |
| Prisma | 7.6.0 | ORM / acesso ao banco |
| PostgreSQL | — | Banco de dados |
| class-validator | — | Validação de DTOs |
| @nestjs/jwt + passport-jwt | — | Autenticação JWT |
| @nestjs/swagger | — | Documentação automática |

## Padrão de Camadas

```
HTTP Request
    ↓
Controller        # roteamento, status HTTP, extração de req.user
    ↓
Service           # regras de negócio, validações, cálculos
    ↓
Prisma Client     # acesso ao banco (gerado em src/generated/prisma)
    ↓
PostgreSQL
```

## Estrutura de Pastas

```
cinema-api/
  prisma/
    schema.prisma           # definição dos modelos
    migrations/             # histórico de migrations SQL
  src/
    main.ts                 # bootstrap, pipes globais, filtros, Swagger
    app.module.ts           # módulo raiz
    generated/prisma/       # Prisma Client gerado (não editar)
    prisma/
      prisma.service.ts     # wrapper do PrismaClient
      prisma.module.ts
    common/
      http-exception.filter.ts  # filtro global de erros
    auth/                   # autenticação JWT
    generos/
    filmes/
    salas/
    sessoes/
    ingressos/
    lanches/
    pedidos/
```

Cada módulo de domínio segue a estrutura:
```
<dominio>/
  <dominio>.module.ts
  <dominio>.controller.ts
  <dominio>.service.ts
  dto/
    create-<dominio>.dto.ts
    update-<dominio>.dto.ts
```

## Configuração Global (main.ts)

- **ValidationPipe**: valida todos os DTOs automaticamente
- **HttpExceptionFilter**: normaliza todas as respostas de erro para `{ message: string }`
- **Swagger**: disponível em `/api` com suporte a Bearer Token
- **Porta**: 3000

## Formato de Resposta de Erro

Todas as respostas de erro retornam:
```json
{ "message": "Descrição do erro em português." }
```

Arrays de erros de validação são concatenados com `; `.

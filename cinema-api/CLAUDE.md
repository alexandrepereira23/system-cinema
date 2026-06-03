# CLAUDE.md — Cinema API

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

> Este projeto faz parte de um monorepo. O frontend React está em `../frontend/`. Consulte `../frontend/CLAUDE.md` para guia do frontend.

## Commands

```bash
# Install dependencies
npm install

# Development (watch mode)
npm run start:dev

# Build
npm run build

# Run tests
npm run test                # unit tests
npm run test:watch          # unit tests in watch mode
npm run test:cov            # with coverage
npm run test:e2e            # end-to-end tests

# Run a single test file
npx jest src/app.controller.spec.ts

# Lint and format
npm run lint                # ESLint with auto-fix
npm run format              # Prettier

# Prisma
npx prisma migrate dev      # apply migrations in development
npx prisma generate         # regenerate Prisma client after schema changes
npx prisma studio           # open browser-based DB UI
```

## Architecture

NestJS modular monolith with a standard three-layer pattern:

```
HTTP Request → Controller → Service → Prisma Client → PostgreSQL
```

- **Controllers** handle routing and HTTP concerns; they call Services.
- **Services** contain business logic; they call the Prisma client directly.
- **Modules** wire controllers and services together and are registered in `AppModule`.

Each domain entity follows this structure under `src/`:
```
src/<domain>/
  <domain>.module.ts
  <domain>.controller.ts
  <domain>.service.ts
  dto/
  <domain>.controller.spec.ts
```

Current domains: `auth`, `generos`, `filmes`, `salas`, `sessoes`, `ingressos`, `lanches`, `pedidos`.

## Authentication & Authorization

JWT-based auth using `@nestjs/jwt` + `passport-jwt`. Guards and decorators live in `src/auth/`.

### Auth module structure
```
src/auth/
  auth.module.ts
  auth.controller.ts       # POST /auth/register, POST /auth/login
  auth.service.ts
  dto/
    register.dto.ts
    login.dto.ts
  enums/
    role.enum.ts           # Role.FUNCIONARIO | Role.CLIENTE
  decorators/
    roles.decorator.ts     # @Roles(...roles)
  guards/
    jwt-auth.guard.ts      # @UseGuards(JwtAuthGuard) — verifica token
    roles.guard.ts         # @UseGuards(RolesGuard) — verifica role
  strategies/
    jwt.strategy.ts        # valida o token e popula req.user
```

### Applying guards to routes

```ts
// Rota publica — sem guard
@Get()
findAll() { ... }

// Rota autenticada (qualquer role)
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Get()
findAll() { ... }

// Rota restrita por role
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.FUNCIONARIO)
@ApiBearerAuth()
@Post()
create(@Body() dto: CreateDto) { ... }
```

### Access matrix

| Recurso | Rota | Acesso |
|---|---|---|
| `GET /generos` | `GET /filmes` | `GET /sessoes` | Público |
| `POST/PATCH/DELETE /generos` | `filmes` | `salas` | `sessoes` | FUNCIONARIO |
| `GET /salas` | `lanches` | `ingressos` | `pedidos` | Autenticado |
| `POST /lanches` | `PATCH /lanches` | `DELETE /lanches` | FUNCIONARIO |
| `POST /ingressos` | `POST /pedidos` | CLIENTE |

### JWT payload shape (req.user after JwtAuthGuard)
```ts
{ id: number; email: string; role: 'FUNCIONARIO' | 'CLIENTE' }
```

## Database Schema (Prisma)

Schema lives in `prisma/schema.prisma`. The Prisma client is generated into `src/generated/prisma` (custom output — import from there, not from `@prisma/client`).

| Model | Key fields |
|---|---|
| `Usuario` | `nome`, `email` (unique), `senha` (bcrypt hash), `role` (Role enum), `dataCriacao` |
| `Genero` | `id`, `nome` (unique) |
| `Filme` | `titulo`, `classificacaoEtaria`, `duracao` (min), `generoId` → `Genero` |
| `Sala` | `numero` (unique), `capacidade`, `poltronas` (Int[]) |
| `Sessao` | `horarioExibicao`, `valorIngresso`, `filmeId` → `Filme`, `salaId` → `Sala` |
| `Ingresso` | `tipo` ('Inteira'/'Meia'), `valorInteira`, `valorMeia`, `valorPago`, `sessaoId` → `Sessao` |
| `LancheCombo` | `nome`, `descricao`, `valorUnitario`, `subtotal` |
| `Pedido` | `qtdMeia`, `valorTotal`, `dataHora` (default now) |
| `PedidoIngresso` | junction — `pedidoId` + `ingressoId` (composite PK) |
| `PedidoLanche` | junction — `pedidoId` + `lancheId` (composite PK) |

After any schema change: `npx prisma generate` then `npx prisma migrate dev`.

## Environment

Requires a `.env` file at the project root:
```
DATABASE_URL="postgresql://user:password@host:port/dbname"
JWT_SECRET="sua-chave-secreta-aqui"
```

Server runs on port `3000` by default.

## Global Configuration (main.ts)

- `ValidationPipe` is enabled globally — all DTOs with class-validator decorators are validated automatically.
- Swagger is configured with Bearer auth support and available at `http://localhost:3000/api`.
  - Use the **Authorize** button in Swagger UI to set the JWT token before testing protected routes.

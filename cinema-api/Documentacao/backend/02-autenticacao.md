# Backend — Autenticação e Autorização

## Fluxo de Autenticação

```
POST /auth/register  →  cria usuário com senha bcrypt
POST /auth/login     →  valida credenciais → retorna JWT
Requisições protegidas → Authorization: Bearer <token>
```

## Estrutura do Módulo Auth

```
src/auth/
  auth.module.ts
  auth.controller.ts       # POST /auth/register, POST /auth/login
  auth.service.ts          # lógica de registro e login
  dto/
    register.dto.ts        # nome, email, senha, role
    login.dto.ts           # email, senha
  enums/
    role.enum.ts           # Role.FUNCIONARIO | Role.CLIENTE
  decorators/
    roles.decorator.ts     # @Roles(...roles)
  guards/
    jwt-auth.guard.ts      # verifica se o token é válido
    roles.guard.ts         # verifica se o usuário tem a role exigida
  strategies/
    jwt.strategy.ts        # valida o token e popula req.user
```

## Payload do JWT (req.user)

```typescript
{ id: number; email: string; role: 'FUNCIONARIO' | 'CLIENTE' }
```

## Como Aplicar Guards em Rotas

```typescript
// Rota pública
@Get()
findAll() { ... }

// Rota autenticada (qualquer role)
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@Get()
findAll(@Req() req: any) { ... }

// Rota restrita por role
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.FUNCIONARIO)
@ApiBearerAuth()
@Post()
create(@Body() dto: CreateDto, @Req() req: any) { ... }
```

## Matriz de Acesso

| Recurso | Método | Acesso |
|---|---|---|
| `/auth/register` | POST | Público |
| `/auth/login` | POST | Público |
| `/generos` | GET | Público |
| `/filmes` | GET | Público |
| `/sessoes` | GET | Público |
| `/generos` | POST/PATCH/DELETE | FUNCIONARIO |
| `/filmes` | POST/PATCH/DELETE | FUNCIONARIO |
| `/salas` | POST/PATCH/DELETE | FUNCIONARIO |
| `/sessoes` | POST/PATCH/DELETE | FUNCIONARIO |
| `/lanches` | POST/PATCH/DELETE | FUNCIONARIO |
| `/salas` | GET | Autenticado |
| `/lanches` | GET | Autenticado |
| `/ingressos` | GET | Autenticado (CLIENTE vê só os seus) |
| `/pedidos` | GET | Autenticado (CLIENTE vê só os seus) |
| `/ingressos` | POST | CLIENTE |
| `/pedidos` | POST | CLIENTE |

## Filtragem por Dono (Ownership)

Para `GET /ingressos` e `GET /pedidos`:
- **FUNCIONARIO**: retorna todos os registros do sistema
- **CLIENTE**: retorna apenas os registros com `usuarioId === req.user.id`

Os registros são vinculados ao usuário no momento da criação (`POST`) — o `usuarioId` é extraído automaticamente do token JWT, não enviado pelo cliente.

# cinema-api

API REST para gerenciamento de cinema — filmes, salas, sessões, ingressos, lanches e pedidos — com autenticação JWT e controle de acesso por perfil.

**Stack:** NestJS · TypeScript · Prisma · PostgreSQL · Passport JWT

> Parte do monorepo. Frontend web em `../cinema-fornt/` · App mobile em `../cinema-mobile/`.

## Requisitos

- Node.js >= 18
- PostgreSQL rodando localmente

## Configuração

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Crie o arquivo `.env` na raiz:
   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/cinema?schema=public"
   JWT_SECRET="sua-chave-secreta-aqui"
   ```

3. Execute as migrations e gere o client Prisma:
   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```

4. (Opcional) Popule o banco com dados de teste:
   ```bash
   npx ts-node --transpile-only prisma/seed.ts
   ```

5. Inicie o servidor:
   ```bash
   npm run start:dev
   ```

A API fica disponível em `http://localhost:3000` e o Swagger em `http://localhost:3000/api`.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run start:dev` | Modo watch (desenvolvimento) |
| `npm run build` | Compila para `dist/` |
| `npm run start:prod` | Executa o build de produção |
| `npm run test` | Testes unitários |
| `npm run lint` | Lint com auto-fix |

## Endpoints

### Auth (público)

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/auth/register` | Registrar novo usuário |
| `POST` | `/auth/login` | Autenticar e obter JWT |
| `POST` | `/auth/forgot-password` | Solicitar token de redefinição de senha |
| `POST` | `/auth/reset-password` | Redefinir senha com token |

### Catálogo

| Recurso | GET | POST | PATCH / DELETE |
|---|---|---|---|
| Gêneros | Público | FUNCIONARIO | FUNCIONARIO |
| Filmes | Público | FUNCIONARIO | FUNCIONARIO |
| Sessões | Público | FUNCIONARIO | FUNCIONARIO |
| `GET /sessoes/:id/assentos` | Público | — | — |
| Salas | Autenticado | FUNCIONARIO | FUNCIONARIO |
| Lanches/Combos | Autenticado | FUNCIONARIO | FUNCIONARIO |
| Ingressos | Autenticado | CLIENTE | — |
| Pedidos | Autenticado | CLIENTE | — |

### Perfis de acesso

| Role | Descrição |
|---|---|
| `CLIENTE` | Visualiza catálogo e realiza compras |
| `FUNCIONARIO` | Gerencia todo o catálogo |

## Banco de dados

```bash
npx prisma studio          # Interface visual para os dados
npx prisma migrate dev     # Aplica novas migrations
npx prisma generate        # Regenera o client após mudanças no schema
```

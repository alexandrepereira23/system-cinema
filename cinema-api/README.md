# Cinema API

API REST para gerenciamento de cinema — filmes, salas, sessões, ingressos, lanches e pedidos — com autenticação JWT e controle de acesso por perfil.

**Stack:** NestJS · TypeScript · Prisma · PostgreSQL · Passport JWT

> Este projeto faz parte de um monorepo. O frontend React está em `../frontend/` — consulte o [README do frontend](../frontend/README.md) para instruções de execução da interface.

## Requisitos

- Node.js >= 18
- PostgreSQL rodando localmente (ou via Docker)

## Configuração

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Crie o arquivo `.env` na raiz do projeto:
   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/cinema?schema=public"
   JWT_SECRET="sua-chave-secreta-aqui"
   ```

3. Execute as migrations e gere o client Prisma:
   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```

4. Inicie o servidor:
   ```bash
   npm run start:dev
   ```

A API ficará disponível em `http://localhost:3000` e a documentação Swagger em `http://localhost:3000/api`.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run start:dev` | Inicia em modo watch (desenvolvimento) |
| `npm run build` | Compila para `dist/` |
| `npm run start:prod` | Executa o build de produção |
| `npm run test` | Testes unitários |
| `npm run test:e2e` | Testes end-to-end |
| `npm run lint` | Lint com auto-fix |

## Autenticação

A API usa JWT (Bearer Token). O fluxo básico:

1. **Registrar** um usuário: `POST /auth/register`
2. **Fazer login**: `POST /auth/login` — retorna `access_token`
3. **Usar o token** no header de todas as rotas protegidas:
   ```
   Authorization: Bearer <access_token>
   ```

No Swagger (`/api`), clique em **Authorize** e cole o token para testar os endpoints protegidos.

### Perfis de acesso (roles)

| Role | Descrição |
|---|---|
| `CLIENTE` | Usuário padrão — visualiza catálogo e realiza pedidos |
| `FUNCIONARIO` | Gerencia todo o catálogo (filmes, salas, sessões, etc.) |

## Endpoints

### Auth (público)

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/auth/register` | Registrar novo usuário |
| `POST` | `/auth/login` | Autenticar e obter JWT |

### Catálogo (controle de acesso por rota)

| Recurso | GET (lista/detalhe) | POST | PATCH / DELETE |
|---|---|---|---|
| Gêneros | Público | FUNCIONARIO | FUNCIONARIO |
| Filmes | Público | FUNCIONARIO | FUNCIONARIO |
| Sessões | Público | FUNCIONARIO | FUNCIONARIO |
| Salas | Autenticado | FUNCIONARIO | FUNCIONARIO |
| Lanches/Combos | Autenticado | FUNCIONARIO | FUNCIONARIO |
| Ingressos | Autenticado | CLIENTE | — |
| Pedidos | Autenticado | CLIENTE | — |

Documentação interativa completa disponível via Swagger em `/api`.

## Banco de dados

Para visualizar e editar os dados diretamente:
```bash
npx prisma studio
```

Para criar uma nova migration após alterar o schema:
```bash
npx prisma migrate dev --name nome-da-migration
```

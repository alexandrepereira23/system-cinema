# Cinema API — Documentação do Sistema

Sistema de controle de cinema desenvolvido como projeto acadêmico (PUC — Tecnologia II).

## Visão Geral

Aplicação fullstack composta por:
- **Backend**: NestJS + Prisma + PostgreSQL (pasta `cinema-api/`)
- **Frontend**: React + Vite + TypeScript (pasta `cinema-fornt/`)

## Estrutura da Documentação

| Pasta | Conteúdo |
|---|---|
| `backend/` | Arquitetura, autenticação, endpoints, regras de negócio |
| `frontend/` | Páginas, componentes, serviços, roteamento |
| `banco-de-dados/` | Schema Prisma, histórico de migrations |
| `changelog.md` | Histórico de alterações do sistema |

## Acesso ao Sistema

| URL | Descrição |
|---|---|
| `http://localhost:3000` | API REST (backend) |
| `http://localhost:3000/api` | Swagger UI (documentação interativa) |
| `http://localhost:5173` | Frontend React |

## Roles de Usuário

| Role | Descrição |
|---|---|
| `FUNCIONARIO` | Acesso ao painel admin — gerencia filmes, salas, sessões, lanches |
| `CLIENTE` | Acesso ao painel cliente — compra ingressos e faz pedidos |

## Comandos Rápidos

```bash
# Backend
cd cinema-api
npm run start:dev       # inicia em modo desenvolvimento

# Frontend
cd cinema-fornt
npm run dev             # inicia o Vite dev server

# Banco de dados
cd cinema-api
npx prisma studio       # interface visual do banco
npx prisma migrate dev  # aplica novas migrations
```

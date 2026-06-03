# Banco de Dados — Histórico de Migrations

Pasta: `cinema-api/prisma/migrations/`

## Migration 1 — `20260401160429_init`

Criação inicial do schema com todos os modelos base:
- `Usuario`, `Genero`, `Filme`, `Sala`, `Sessao`
- `Ingresso`, `LancheCombo`, `Pedido`
- `PedidoIngresso`, `PedidoLanche` (junctions)

## Migration 2 — `20260407224905_add_usuario_auth`

Adição do módulo de autenticação:
- Enum `Role` (FUNCIONARIO, CLIENTE)
- Campos `nome`, `senha`, `role`, `dataCriacao` no modelo `Usuario`

## Migration 3 — `20260409102318_add_usuario_to_ingresso_pedido`

Implementação de ownership (posse por usuário):
- `usuarioId Int` adicionado a `Ingresso`
- `usuarioId Int` adicionado a `Pedido`
- Foreign keys para `Usuario` em ambos os modelos
- Relações inversas adicionadas em `Usuario`

**Observação:** Esta migration incluiu `DELETE` dos dados de teste existentes (que não tinham dono associado) antes de adicionar a coluna `NOT NULL`.

## Migration 4 — `20260409103848_add_quantidade_to_pedidolanche`

Suporte a quantidade de lanches por pedido:
- `quantidade Int @default(1)` adicionado a `PedidoLanche`

Migração segura — registros existentes recebem valor padrão 1.

## Migration 5 — `20260409104833_add_tipo_to_lanchecombo`

Distinção entre lanches individuais e combos:
- `tipo String @default("Lanche")` adicionado a `LancheCombo`
- Valores válidos: `'Lanche'` | `'Combo'`

Migração segura — registros existentes recebem valor padrão `'Lanche'`.

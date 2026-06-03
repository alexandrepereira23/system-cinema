# Changelog

## 2026-04-09 — Sessão de refatoração e novas funcionalidades

### Formato de resposta de erro unificado

**Problema:** O backend retornava `{ statusCode, message, error }` por padrão. O frontend precisava de um formato consistente para exibir erros em modais.

**Solução:**
- Criado `src/common/http-exception.filter.ts` — filtro global que transforma todas as respostas de erro para `{ message: string }`
- Erros de validação de DTO (arrays) são concatenados com `; `
- Registrado globalmente em `main.ts`

**Arquivos alterados:** `src/main.ts`, `src/common/http-exception.filter.ts` (novo)

---

### FIX: Ingressos e pedidos sem filtro por usuário

**Problema:** `GET /ingressos` e `GET /pedidos` retornavam todos os registros do sistema para qualquer usuário autenticado, incluindo CLIENTEs vendo compras de outros usuários.

**Solução:**
- Adicionado `usuarioId` aos modelos `Ingresso` e `Pedido` no schema Prisma
- `POST /ingressos` e `POST /pedidos` agora gravam `usuarioId` do token JWT automaticamente
- `GET /ingressos` e `GET /pedidos`: FUNCIONARIO vê todos; CLIENTE vê apenas os seus
- `GET /ingressos/:id` e `GET /pedidos/:id`: CLIENTE só acessa o que é seu

**Arquivos alterados:** `prisma/schema.prisma`, `src/ingressos/ingressos.controller.ts`, `src/ingressos/ingressos.service.ts`, `src/pedidos/pedidos.controller.ts`, `src/pedidos/pedidos.service.ts`, `src/types/ingresso.ts`, `src/types/pedido.ts`

---

### Quantidade de ingressos na compra

**Problema:** Só era possível comprar um ingresso por vez.

**Solução:**
- `CreateIngressoDto`: novo campo opcional `quantidade` (padrão 1)
- Backend verifica capacidade para a quantidade total solicitada, com mensagem informativa ("Apenas X disponíveis")
- Backend cria N ingressos em uma transação Prisma
- Frontend: stepper +/− no modal de compra; total exibido em tempo real

**Arquivos alterados:** `src/ingressos/dto/create-ingresso.dto.ts`, `src/ingressos/ingressos.service.ts`, `src/types/ingresso.ts`, `src/pages/cliente/MeusIngressos.tsx`

---

### Quantidade de lanches por pedido

**Problema:** Cada lanche podia ser adicionado no máximo uma vez por pedido (sem quantidade). Interface usava checkboxes simples.

**Solução:**
- `PedidoLanche`: adicionado `quantidade Int @default(1)`
- `CreatePedidoDto`: campo `lanches?: [{ lancheId, quantidade }]` (substituiu `lancheIds[]`)
- Backend calcula `valorTotal` considerando `valorUnitario × quantidade` por lanche
- Frontend: steppers +/− por lanche (0 = não incluído); total em tempo real; tabela exibe `Nome ×2`

**Arquivos alterados:** `prisma/schema.prisma`, `src/pedidos/dto/create-pedido.dto.ts`, `src/pedidos/pedidos.service.ts`, `src/types/pedido.ts`, `src/pages/cliente/MeusPedidos.tsx`

---

### Distinção entre Lanche e Combo

**Problema:** O modelo `LancheCombo` não diferenciava lanches individuais de combos. Não havia como criar um "Combo" — tudo era chamado de "Lanche".

**Solução:**
- `LancheCombo`: novo campo `tipo String @default("Lanche")` com valores `'Lanche'` | `'Combo'`
- Backend DTO aceita `tipo` opcional (padrão `'Lanche'`)
- Admin: formulário tem seletor visual 🍿 Lanche / 🎁 Combo; tabela exibe badge por tipo
- Cliente: ícone correto por tipo na lista de seleção do pedido

**Arquivos alterados:** `prisma/schema.prisma`, `src/lanches/dto/create-lanch.dto.ts`, `src/lanches/lanches.service.ts`, `src/types/lanche.ts`, `src/pages/admin/Lanches.tsx`, `src/pages/cliente/MeusPedidos.tsx`

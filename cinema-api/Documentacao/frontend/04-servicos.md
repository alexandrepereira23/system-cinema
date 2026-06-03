# Frontend — Serviços e Tipos

## API Client (`src/services/api.ts`)

Instância axios com:
- Base URL: variável de ambiente `VITE_API_BASE_URL` (fallback para string vazia, usando o proxy do Vite)
- Interceptor de request: injeta `Authorization: Bearer <token>` em todas as requisições
- Interceptor de response: trata 401 → limpa token e redireciona para `/login`

## Serviços

Cada serviço expõe métodos que fazem chamadas HTTP e retornam `response.data`:

### authService
```typescript
login(dto)     → POST /auth/login     → { access_token: string }
register(dto)  → POST /auth/register  → Usuario
```

### generosService
```typescript
findAll()          → GET /generos
create(dto)        → POST /generos
update(id, dto)    → PATCH /generos/:id
remove(id)         → DELETE /generos/:id
```

### filmesService / salasService / sessoesService / lanchesService
Mesmo padrão: `findAll`, `findOne`, `create`, `update`, `remove`

### ingressosService
```typescript
findAll()      → GET /ingressos   (filtrado por usuário no backend)
findOne(id)    → GET /ingressos/:id
create(dto)    → POST /ingressos  → Ingresso[]
```

### pedidosService
```typescript
findAll()      → GET /pedidos     (filtrado por usuário no backend)
findOne(id)    → GET /pedidos/:id
create(dto)    → POST /pedidos    → Pedido
```

## Tipos TypeScript (`src/types/`)

### ingresso.ts
```typescript
interface Ingresso {
  id: number; sessaoId: number; tipo: 'Inteira' | 'Meia';
  valorInteira: number; valorMeia: number; valorPago: number;
  usuarioId: number; sessao?: Sessao;
}
interface CreateIngressoDto {
  sessaoId: number; tipo: 'Inteira' | 'Meia';
  valorInteira: number; valorMeia: number; quantidade: number;
}
```

### lanche.ts
```typescript
interface LancheCombo {
  id: number; nome: string; descricao: string;
  tipo: 'Lanche' | 'Combo'; valorUnitario: number; subtotal?: number;
}
interface CreateLancheDto {
  nome: string; descricao: string; tipo: 'Lanche' | 'Combo'; valorUnitario: number;
}
```

### pedido.ts
```typescript
interface PedidoIngresso { pedidoId: number; ingressoId: number; ingresso?: Ingresso; }
interface PedidoLanche   { pedidoId: number; lancheId: number; quantidade: number; lanche?: LancheCombo; }
interface Pedido {
  id: number; qtdMeia: number; valorTotal: number;
  dataHora: string; usuarioId: number;
  ingressos?: PedidoIngresso[]; lanches?: PedidoLanche[];
}
interface LancheItemDto  { lancheId: number; quantidade: number; }
interface CreatePedidoDto { ingressoIds: number[]; lanches?: LancheItemDto[]; }
```

## Componentes Reutilizáveis

| Componente | Descrição |
|---|---|
| `Button` | Botão com variants (primary, secondary, danger) e loading state |
| `FormField` | Input, select ou textarea com label |
| `Modal` | Modal genérico com header, body e footer |
| `ConfirmModal` | Modal de confirmação (usado em deletar) |
| `Table` | Tabela genérica com `columns` e `keyExtractor` |
| `Loading` | Spinner de carregamento |
| `PageHeader` | Cabeçalho de página com título, subtítulo, ícone e botão de ação |
| `Toast` | Sistema de notificações (success/error/info, 4.5s auto-dismiss) |

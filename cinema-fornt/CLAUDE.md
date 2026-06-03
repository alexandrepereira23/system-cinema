# CLAUDE.md — Cinema Frontend

Guia para o Claude Code ao trabalhar neste projeto.

## Comandos

```bash
# Instalar dependências
npm install

# Desenvolvimento (HMR)
npm run dev

# Build de produção
npm run build

# Preview do build
npm run preview

# Type-check sem emitir arquivos
npx tsc --noEmit

# Lint
npm run lint
```

## Stack

| Tecnologia | Versão | Uso |
|---|---|---|
| React | 18 | UI |
| TypeScript | 5 | Tipagem estática |
| Tailwind CSS | 4 | Estilo (via `@tailwindcss/vite`) |
| Vite | 8 | Bundler + dev server |
| React Router | 6 | Navegação SPA |
| Axios | 1.x | HTTP client com interceptores |
| jwt-decode | 4 | Decodificar payload do JWT no cliente |
| clsx | 2 | Combinar classes condicionalmente |

## Arquitetura

```
src/
├── types/        → Interfaces TypeScript de todas as entidades da API
├── services/     → Um arquivo por entidade + api.ts (instância Axios)
├── contexts/     → AuthContext (estado de autenticação global)
├── components/   → Componentes reutilizáveis
└── pages/        → Páginas organizadas por acesso (public / admin / cliente)
```

### Fluxo de dados

```
Página → Service → api.ts (Axios + interceptores) → Backend NestJS
```

- **Services** são funções simples que chamam `api.get/post/patch/delete` e retornam a `data`.
- **Páginas** chamam services, gerenciam estado local com `useState` e exibem feedback via `useToast`.
- **AuthContext** disponibiliza `user`, `token`, `login()`, `logout()` e `isAuthenticated` em toda a árvore.

## Autenticação

### Interceptores Axios (`src/services/api.ts`)

```ts
// Request: injeta Bearer token em toda requisição
config.headers.Authorization = `Bearer ${localStorage.getItem('token')}`;

// Response: redireciona para /login em erros 401
if (error.response?.status === 401) window.location.href = '/login';
```

### AuthContext (`src/contexts/AuthContext.tsx`)

```ts
// JWT payload decodificado: { sub: number, email: string, role: Role }
// login(token, nome?) → salva no localStorage, popula user
// logout()           → limpa localStorage, zera user
```

### ProtectedRoute (`src/components/ProtectedRoute.tsx`)

```tsx
// Sem token → redireciona para /login
// Role errada → redireciona para /
<ProtectedRoute role="FUNCIONARIO">
  <Generos />
</ProtectedRoute>
```

## Padrão de páginas CRUD

Cada página CRUD de FUNCIONARIO segue este padrão:

```tsx
// 1. Estado
const [items, setItems] = useState<T[]>([]);
const [modal, setModal] = useState<ModalState>(null); // null | create | edit | delete
const [saving, setSaving] = useState(false);
const [form, setForm] = useState<CreateDto>(emptyForm());

// 2. Load
const load = () => service.findAll().then(setItems).catch(...).finally(...);
useEffect(load, []);

// 3. Handlers
const handleSave = async () => { /* create ou update */ };
const handleDelete = async () => { /* remove */ };

// 4. Render
return (
  <>
    <PageHeader ... />
    <Table ... />
    {modal === 'create' | 'edit' && <Modal>...</Modal>}
    {modal === 'delete' && <ConfirmModal ... />}
  </>
);
```

## Design system (tema dark cinema)

| Token | Valor |
|---|---|
| Background | `#0c0c12` |
| Surface (cards) | `#13131a` |
| Surface elevada | `#16161f` |
| Borda sutil | `rgba(255,255,255,0.07)` |
| Acento primary | `linear-gradient(135deg, #6366f1, #8b5cf6)` |
| Texto primário | `#f1f5f9` (slate-100) |
| Texto secundário | `#94a3b8` (slate-400) |
| Texto muted | `#475569` (slate-600) |
| Sucesso | `#34d399` |
| Perigo | `#ef4444` |

### Classes utilitárias (definidas em `index.css`)

| Classe | Uso |
|---|---|
| `.glass` | Superfície com blur + borda translúcida |
| `.gradient-text` | Texto com gradiente indigo→violet |
| `.input-dark` | Input com estilo escuro e glow indigo no focus |
| `.animate-slide-up` | Animação de entrada de modais |
| `.animate-fade-in` | Fade-in genérico |
| `.shadow-glow` | Box-shadow com halo indigo |

## Configuração do proxy (Vite)

Em desenvolvimento, as chamadas de API não precisam de URL absoluta. O `vite.config.ts` faz proxy automático:

```ts
proxy: {
  '^/(auth|generos|filmes|salas|sessoes|ingressos|lanches|pedidos)': {
    target: 'http://localhost:3000',
    changeOrigin: true,
  },
}
```

Em produção, defina `VITE_API_BASE_URL` no `.env`.

## Variáveis de ambiente

| Variável | Padrão | Descrição |
|---|---|---|
| `VITE_API_BASE_URL` | `""` (vazio) | URL base da API. Vazio = usa proxy do Vite |

## Adicionar uma nova entidade

1. Criar `src/types/<entidade>.ts` com as interfaces
2. Criar `src/services/<entidade>Service.ts` usando `api.ts`
3. Criar a página em `src/pages/admin/<Entidade>.tsx` ou `src/pages/cliente/`
4. Adicionar a rota em `src/App.tsx` dentro de `<ProtectedRoute role="...">`
5. Adicionar o link de navegação em `src/components/Layout.tsx`

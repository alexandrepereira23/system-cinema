# cinema-fornt

Interface web do CinemaApp com tema dark cinema, autenticação JWT e controle de acesso por perfil.

**Stack:** React 18 · TypeScript · Tailwind CSS v4 · Vite · Axios · React Router v6

> Parte do monorepo. API em `../cinema-api/` · App mobile em `../cinema-mobile/`.

## Requisitos

- Node.js >= 18
- `cinema-api` rodando em `http://localhost:3000`

## Configuração

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Configure o ambiente (opcional em desenvolvimento):
   ```bash
   cp .env.example .env
   ```
   Em desenvolvimento, deixe `VITE_API_BASE_URL=` vazio — o Vite faz proxy automático para `localhost:3000`.

3. Inicie:
   ```bash
   npm run dev
   ```

Disponível em `http://localhost:5173`.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Desenvolvimento com HMR |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve o build localmente |
| `npm run lint` | Lint com ESLint |

## Funcionalidades

### Perfil FUNCIONARIO
| Recurso | Operações |
|---|---|
| Gêneros | Criar, listar, editar, excluir |
| Filmes | Criar, listar, editar, excluir |
| Salas | Criar com poltronas numeradas, editar, excluir |
| Sessões | Criar, listar, editar, excluir |
| Lanches & Combos | Criar, listar, editar, excluir |
| Ingressos | Visualizar todos |
| Pedidos | Visualizar todos com receita total |

### Perfil CLIENTE
| Recurso | Operações |
|---|---|
| Filmes | Visualizar catálogo |
| Sessões | Visualizar programação |
| Ingressos | Comprar (Inteira ou Meia) e visualizar |
| Pedidos | Criar com ingressos e lanches |

## Rotas

| Rota | Acesso | Descrição |
|---|---|---|
| `/login` | Público | Login |
| `/registro` | Público | Criar conta |
| `/filmes` | Público | Catálogo de filmes |
| `/sessoes` | Público | Programação de sessões |
| `/admin/generos` | FUNCIONARIO | CRUD de gêneros |
| `/admin/filmes` | FUNCIONARIO | CRUD de filmes |
| `/admin/salas` | FUNCIONARIO | CRUD de salas |
| `/admin/sessoes` | FUNCIONARIO | CRUD de sessões |
| `/admin/lanches` | FUNCIONARIO | CRUD de lanches/combos |
| `/admin/ingressos` | FUNCIONARIO | Visualizar ingressos |
| `/admin/pedidos` | FUNCIONARIO | Visualizar pedidos |
| `/meus-ingressos` | CLIENTE | Comprar e ver ingressos |
| `/meus-pedidos` | CLIENTE | Criar e ver pedidos |

## Estrutura

```
src/
├── types/              # Interfaces TypeScript das entidades
├── services/           # Um arquivo por entidade + api.ts (Axios + interceptors)
├── contexts/
│   └── AuthContext.tsx # Estado global de autenticação (JWT)
├── components/         # Button, FormField, Layout, Modal, Table, Toast...
└── pages/
    ├── Login.tsx
    ├── Registro.tsx
    ├── FilmesPublico.tsx
    ├── SessoesPublico.tsx
    ├── admin/          # Páginas do FUNCIONARIO
    └── cliente/        # Páginas do CLIENTE
```

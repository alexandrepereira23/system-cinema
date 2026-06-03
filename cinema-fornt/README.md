# CinemaApp — Frontend

Interface web do CinemaApp com tema dark cinema, autenticação JWT e controle de acesso por perfil.

**Stack:** React 18 · TypeScript · Tailwind CSS v4 · Vite · Axios · React Router · Context API

## Pré-requisitos

- Node.js >= 18
- A [API do CinemaApp](https://github.com/seu-usuario/cinema-api) rodando (por padrão em `http://localhost:3000`)

## Instalação e execução

```bash
# 1. Clone o repositório
git clone https://github.com/seu-usuario/cinema-frontend.git
cd cinema-frontend

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env

# 4. Inicie o servidor de desenvolvimento
npm run dev
```

A aplicação estará disponível em `http://localhost:5173`.

## Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
# Deixe vazio para usar o proxy do Vite em desenvolvimento (recomendado)
VITE_API_BASE_URL=

# Em produção, defina a URL completa da API:
# VITE_API_BASE_URL=https://api.meucinema.com
```

> Em desenvolvimento com `VITE_API_BASE_URL` vazio, o Vite faz proxy automático das chamadas de API para `http://localhost:3000`, evitando problemas de CORS.

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Inicia em modo de desenvolvimento com HMR |
| `npm run build` | Compila TypeScript e gera bundle em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run lint` | Lint com ESLint |

## Funcionalidades

### Autenticação
- Registro de conta com escolha de perfil (Cliente ou Funcionário)
- Login com email e senha — token JWT salvo no `localStorage`
- Logout com limpeza de sessão
- Redirecionamento automático para login em rotas protegidas
- Token injetado automaticamente em todas as requisições via interceptor Axios
- Erros `401` (token expirado) redirecionam para a tela de login

### Perfil FUNCIONARIO
| Recurso | Operações |
|---|---|
| Gêneros | Criar, listar, editar, excluir |
| Filmes | Criar, listar, editar, excluir |
| Salas | Criar, listar, editar, excluir |
| Sessões | Criar, listar, editar, excluir |
| Lanches & Combos | Criar, listar, editar, excluir |
| Ingressos | Visualizar todos |
| Pedidos | Visualizar todos com receita total |

### Perfil CLIENTE
| Recurso | Operações |
|---|---|
| Filmes | Visualizar catálogo |
| Sessões | Visualizar programação |
| Ingressos | Comprar (Inteira ou Meia) e visualizar os seus |
| Pedidos | Criar selecionando ingressos e lanches, com cálculo de total em tempo real |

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

## Estrutura do projeto

```
src/
├── types/              # Interfaces TypeScript de todas as entidades
├── services/           # Um arquivo por entidade + api.ts (Axios)
├── contexts/
│   └── AuthContext.tsx # Estado global de autenticação
├── components/
│   ├── Button.tsx
│   ├── FormField.tsx
│   ├── Layout.tsx      # Header com nav dinâmica por role
│   ├── Loading.tsx
│   ├── Modal.tsx
│   ├── PageHeader.tsx
│   ├── ProtectedRoute.tsx
│   ├── Table.tsx
│   └── Toast.tsx
└── pages/
    ├── Login.tsx
    ├── Registro.tsx
    ├── FilmesPublico.tsx
    ├── SessoesPublico.tsx
    ├── admin/          # Páginas do FUNCIONARIO
    └── cliente/        # Páginas do CLIENTE
```

## Tecnologias

| Biblioteca | Versão | Finalidade |
|---|---|---|
| React | 18 | Interface |
| TypeScript | 5 | Tipagem estática |
| Tailwind CSS | 4 | Estilização |
| Vite | 8 | Bundler e dev server |
| React Router DOM | 6 | Navegação SPA |
| Axios | 1.x | Requisições HTTP |
| jwt-decode | 4 | Decodificar payload JWT |
| clsx | 2 | Classes CSS condicionais |

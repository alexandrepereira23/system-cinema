# Frontend — Arquitetura

## Stack

| Tecnologia | Função |
|---|---|
| React 18 | UI |
| Vite | Build tool / dev server |
| TypeScript | Tipagem |
| React Router v6 | Roteamento |
| Axios | HTTP client |
| Tailwind CSS | Estilização |
| jwt-decode | Decodificação do token no cliente |

## Estrutura de Pastas

```
cinema-fornt/src/
  main.tsx              # entry point
  App.tsx               # rotas principais
  index.css             # estilos globais
  contexts/
    AuthContext.tsx      # estado de autenticação global
  services/
    api.ts              # instância axios + interceptors
    authService.ts
    filmesService.ts
    generosService.ts
    ingressosService.ts
    lanchesService.ts
    pedidosService.ts
    salasService.ts
    sessoesService.ts
  types/
    ingresso.ts
    lanche.ts
    pedido.ts
    sessao.ts
    filme.ts
    (outros)
  pages/
    Login.tsx
    Registro.tsx
    FilmesPublico.tsx
    SessoesPublico.tsx
    admin/              # acessíveis apenas para FUNCIONARIO
      Generos.tsx
      Filmes.tsx
      Salas.tsx
      Sessoes.tsx
      Ingressos.tsx     # visualização de todos os ingressos
      Lanches.tsx       # CRUD de lanches e combos
      Pedidos.tsx       # visualização de todos os pedidos
    cliente/            # acessíveis apenas para CLIENTE
      MeusIngressos.tsx # compra e listagem dos próprios ingressos
      MeusPedidos.tsx   # criação e listagem dos próprios pedidos
  components/
    Button.tsx
    FormField.tsx
    Loading.tsx
    Modal.tsx           # inclui ConfirmModal
    PageHeader.tsx
    Table.tsx
    Toast.tsx           # sistema de notificações
```

## Roteamento

As rotas são protegidas por role. Após login:
- **FUNCIONARIO** → redireciona para `/admin/generos`
- **CLIENTE** → redireciona para `/filmes`

## Proxy de Desenvolvimento

O Vite proxy encaminha chamadas ao backend:
```
/api/* → http://localhost:3000
```

Configurado em `vite.config.ts`.

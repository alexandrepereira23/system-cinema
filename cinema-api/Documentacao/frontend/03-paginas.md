# Frontend — Páginas

## Páginas Públicas

### Login (`/login`)
- Formulário: email + senha
- Após login redireciona conforme role: FUNCIONARIO → `/admin/generos`, CLIENTE → `/filmes`

### Registro (`/registro`)
- Formulário: nome, email, senha, role (CLIENTE ou FUNCIONARIO)
- Após cadastro, redireciona para login

### Filmes Público (`/filmes`)
- Lista todos os filmes disponíveis
- Acessível sem login

### Sessões Público (`/sessoes`)
- Lista todas as sessões disponíveis
- Acessível sem login

---

## Painel Admin (FUNCIONARIO)

### Gêneros (`/admin/generos`)
- CRUD completo: listar, criar, editar, excluir

### Filmes (`/admin/filmes`)
- CRUD completo
- Validações de data exibidas via toast

### Salas (`/admin/salas`)
- CRUD completo
- Campo poltronas: array de números

### Sessões (`/admin/sessoes`)
- CRUD completo
- Validações de horário contra datas do filme

### Ingressos (`/admin/ingressos`)
- Somente visualização (leitura)
- Exibe todos os ingressos do sistema

### Lanches & Combos (`/admin/lanches`)
- CRUD completo
- Formulário com seletor de tipo: 🍿 Lanche / 🎁 Combo
- Tabela exibe tipo com badge colorido

### Pedidos (`/admin/pedidos`)
- Somente visualização (leitura)
- Exibe todos os pedidos do sistema com ingressos e lanches associados

---

## Painel Cliente (CLIENTE)

### Meus Ingressos (`/meus-ingressos`)
- Lista os ingressos do usuário autenticado
- Botão "Comprar Ingresso" abre modal com:
  - Seleção de sessão (dropdown)
  - Seleção de tipo: Inteira / Meia (cards clicáveis com preço)
  - Quantidade (stepper +/−, mín. 1)
  - Total calculado em tempo real (`valorUnitario × quantidade`)
- Backend cria N ingressos em uma transação

### Meus Pedidos (`/meus-pedidos`)
- Lista os pedidos do usuário autenticado
- Tabela exibe: Data/Hora, Filmes, Lanches (com quantidade ×N), Total
- Botão "Novo Pedido" abre modal com:
  - **Ingressos**: checkboxes para selecionar ingressos disponíveis do usuário
  - **Lanches & Combos**: stepper +/− por item (0 = não incluído)
  - Total calculado em tempo real (soma ingressos + lanches × quantidade)
- `valorTotal` e `qtdMeia` calculados pelo backend

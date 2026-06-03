# Backend — Endpoints

Base URL: `http://localhost:3000`  
Swagger UI: `http://localhost:3000/api`

Para rotas protegidas, enviar header: `Authorization: Bearer <token>`

## Auth

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/auth/register` | Público | Registra novo usuário |
| POST | `/auth/login` | Público | Login, retorna `{ access_token }` |

**POST /auth/register**
```json
{ "nome": "string", "email": "string", "senha": "string", "role": "CLIENTE|FUNCIONARIO" }
```

**POST /auth/login**
```json
{ "email": "string", "senha": "string" }
```
Retorna: `{ "access_token": "eyJ..." }`

---

## Gêneros

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/generos` | Público | Lista todos |
| GET | `/generos/:id` | Público | Busca por ID |
| POST | `/generos` | FUNCIONARIO | Cria gênero |
| PATCH | `/generos/:id` | FUNCIONARIO | Atualiza gênero |
| DELETE | `/generos/:id` | FUNCIONARIO | Remove gênero |

---

## Filmes

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/filmes` | Público | Lista todos |
| GET | `/filmes/:id` | Público | Busca por ID |
| POST | `/filmes` | FUNCIONARIO | Cria filme |
| PATCH | `/filmes/:id` | FUNCIONARIO | Atualiza filme |
| DELETE | `/filmes/:id` | FUNCIONARIO | Remove filme |

---

## Salas

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/salas` | Autenticado | Lista todas |
| GET | `/salas/:id` | Autenticado | Busca por ID |
| POST | `/salas` | FUNCIONARIO | Cria sala |
| PATCH | `/salas/:id` | FUNCIONARIO | Atualiza sala |
| DELETE | `/salas/:id` | FUNCIONARIO | Remove sala |

---

## Sessões

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/sessoes` | Público | Lista todas |
| GET | `/sessoes/:id` | Público | Busca por ID |
| POST | `/sessoes` | FUNCIONARIO | Cria sessão |
| PATCH | `/sessoes/:id` | FUNCIONARIO | Atualiza sessão |
| DELETE | `/sessoes/:id` | FUNCIONARIO | Remove sessão |

---

## Ingressos

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/ingressos` | Autenticado | Lista (CLIENTE: só os seus; FUNCIONARIO: todos) |
| GET | `/ingressos/:id` | Autenticado | Busca por ID (CLIENTE: só o seu) |
| POST | `/ingressos` | CLIENTE | Compra ingresso(s) |

**POST /ingressos**
```json
{
  "sessaoId": 1,
  "tipo": "Inteira | Meia",
  "valorInteira": 25.90,
  "valorMeia": 12.95,
  "quantidade": 2
}
```
- `quantidade` é opcional, padrão 1
- Retorna array com os ingressos criados
- `usuarioId` é extraído automaticamente do token

---

## Lanches

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/lanches` | Autenticado | Lista todos |
| GET | `/lanches/:id` | Autenticado | Busca por ID |
| POST | `/lanches` | FUNCIONARIO | Cria lanche ou combo |
| PATCH | `/lanches/:id` | FUNCIONARIO | Atualiza |
| DELETE | `/lanches/:id` | FUNCIONARIO | Remove |

**POST /lanches**
```json
{
  "nome": "Pipoca Grande",
  "descricao": "Balde de pipoca salgada 1L",
  "tipo": "Lanche | Combo",
  "valorUnitario": 18.50
}
```
- `tipo` é opcional, padrão `"Lanche"`

---

## Pedidos

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| GET | `/pedidos` | Autenticado | Lista (CLIENTE: só os seus; FUNCIONARIO: todos) |
| GET | `/pedidos/:id` | Autenticado | Busca por ID (CLIENTE: só o seu) |
| POST | `/pedidos` | CLIENTE | Cria pedido |

**POST /pedidos**
```json
{
  "ingressoIds": [1, 2],
  "lanches": [
    { "lancheId": 1, "quantidade": 2 },
    { "lancheId": 3, "quantidade": 1 }
  ]
}
```
- `lanches` é opcional
- `valorTotal` e `qtdMeia` são calculados automaticamente pelo servidor
- `usuarioId` é extraído automaticamente do token

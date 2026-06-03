# Backend — Modelos de Dados

Schema completo em `cinema-api/prisma/schema.prisma`.  
Prisma Client gerado em `cinema-api/src/generated/prisma` (import de lá, não de `@prisma/client`).

## Diagrama de Relacionamentos

```
Usuario ──< Ingresso
Usuario ──< Pedido

Genero ──< Filme ──< Sessao ──< Ingresso
                 Sala ──< Sessao

Pedido >──< Ingresso   (via PedidoIngresso)
Pedido >──< LancheCombo (via PedidoLanche)
```

## Modelos

### Usuario
| Campo | Tipo | Notas |
|---|---|---|
| id | Int | PK, autoincrement |
| nome | String | |
| email | String | unique |
| senha | String | hash bcrypt |
| role | Role | FUNCIONARIO \| CLIENTE (default CLIENTE) |
| dataCriacao | DateTime | default now() |
| ingressos | Ingresso[] | relação inversa |
| pedidos | Pedido[] | relação inversa |

### Genero
| Campo | Tipo | Notas |
|---|---|---|
| id | Int | PK |
| nome | String | unique |

### Filme
| Campo | Tipo | Notas |
|---|---|---|
| id | Int | PK |
| titulo | String | |
| sinopse | String? | opcional |
| classificacaoEtaria | String | |
| duracao | Int | em minutos |
| elenco | String? | opcional |
| dataInicioExibicao | DateTime? | validada no service |
| dataFinalExibicao | DateTime? | validada no service |
| generoId | Int | FK → Genero |

### Sala
| Campo | Tipo | Notas |
|---|---|---|
| id | Int | PK |
| numero | Int | unique |
| capacidade | Int | total de lugares |
| poltronas | Int[] | array de números das poltronas |

### Sessao
| Campo | Tipo | Notas |
|---|---|---|
| id | Int | PK |
| horarioExibicao | DateTime | validado contra datas do filme |
| filmeId | Int | FK → Filme |
| salaId | Int | FK → Sala |
| valorIngresso | Float | preço inteira; meia = 50% |

### Ingresso
| Campo | Tipo | Notas |
|---|---|---|
| id | Int | PK |
| valorInteira | Float | copiado da sessão |
| valorMeia | Float | calculado (50% da inteira) |
| tipo | String | 'Inteira' \| 'Meia' |
| valorPago | Float | calculado no service |
| sessaoId | Int | FK → Sessao |
| usuarioId | Int | FK → Usuario (dono do ingresso) |

### LancheCombo
| Campo | Tipo | Notas |
|---|---|---|
| id | Int | PK |
| nome | String | |
| descricao | String | |
| tipo | String | 'Lanche' \| 'Combo' (default 'Lanche') |
| valorUnitario | Float | preço por unidade |
| subtotal | Float | igual a valorUnitario (campo legado) |

### Pedido
| Campo | Tipo | Notas |
|---|---|---|
| id | Int | PK |
| qtdMeia | Int | calculado automaticamente |
| valorTotal | Float | calculado automaticamente |
| dataHora | DateTime | default now() |
| usuarioId | Int | FK → Usuario (dono do pedido) |

### PedidoIngresso (junction)
| Campo | Tipo | Notas |
|---|---|---|
| pedidoId | Int | PK composta |
| ingressoId | Int | PK composta |

### PedidoLanche (junction)
| Campo | Tipo | Notas |
|---|---|---|
| pedidoId | Int | PK composta |
| lancheId | Int | PK composta |
| quantidade | Int | default 1 |

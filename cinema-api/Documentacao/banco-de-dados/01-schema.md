# Banco de Dados — Schema

Banco: **PostgreSQL**  
ORM: **Prisma 7.6.0**  
Schema: `cinema-api/prisma/schema.prisma`  
Client gerado em: `cinema-api/src/generated/prisma`

## Configuração do Prisma

```prisma
generator client {
  provider     = "prisma-client"
  output       = "../src/generated/prisma"
  moduleFormat = "cjs"
}

datasource db {
  provider = "postgresql"
  // url definida em .env → DATABASE_URL
}
```

## Schema Atual (completo)

```prisma
enum Role {
  FUNCIONARIO
  CLIENTE
}

model Usuario {
  id          Int        @id @default(autoincrement())
  nome        String
  email       String     @unique
  senha       String
  role        Role       @default(CLIENTE)
  dataCriacao DateTime   @default(now())
  ingressos   Ingresso[]
  pedidos     Pedido[]
}

model Genero {
  id     Int     @id @default(autoincrement())
  nome   String  @unique
  filmes Filme[]
}

model Filme {
  id                  Int       @id @default(autoincrement())
  titulo              String
  sinopse             String?
  classificacaoEtaria String
  duracao             Int
  elenco              String?
  dataInicioExibicao  DateTime?
  dataFinalExibicao   DateTime?
  generoId            Int
  genero              Genero    @relation(fields: [generoId], references: [id])
  sessoes             Sessao[]
}

model Sala {
  id         Int      @id @default(autoincrement())
  numero     Int      @unique
  capacidade Int
  poltronas  Int[]
  sessoes    Sessao[]
}

model Sessao {
  id              Int        @id @default(autoincrement())
  horarioExibicao DateTime
  filmeId         Int
  salaId          Int
  valorIngresso   Float
  filme           Filme      @relation(fields: [filmeId], references: [id])
  sala            Sala       @relation(fields: [salaId], references: [id])
  ingressos       Ingresso[]
}

model Ingresso {
  id           Int              @id @default(autoincrement())
  valorInteira Float
  valorMeia    Float
  tipo         String
  valorPago    Float
  sessaoId     Int
  sessao       Sessao           @relation(fields: [sessaoId], references: [id])
  usuarioId    Int
  usuario      Usuario          @relation(fields: [usuarioId], references: [id])
  pedidos      PedidoIngresso[]
}

model LancheCombo {
  id            Int            @id @default(autoincrement())
  nome          String
  descricao     String
  tipo          String         @default("Lanche")
  valorUnitario Float
  subtotal      Float
  pedidos       PedidoLanche[]
}

model Pedido {
  id         Int              @id @default(autoincrement())
  qtdMeia    Int
  valorTotal Float
  dataHora   DateTime         @default(now())
  usuarioId  Int
  usuario    Usuario          @relation(fields: [usuarioId], references: [id])
  ingressos  PedidoIngresso[]
  lanches    PedidoLanche[]
}

model PedidoIngresso {
  pedidoId   Int
  ingressoId Int
  pedido     Pedido   @relation(fields: [pedidoId], references: [id])
  ingresso   Ingresso @relation(fields: [ingressoId], references: [id])
  @@id([pedidoId, ingressoId])
}

model PedidoLanche {
  pedidoId   Int
  lancheId   Int
  quantidade Int         @default(1)
  pedido     Pedido      @relation(fields: [pedidoId], references: [id])
  lanche     LancheCombo @relation(fields: [lancheId], references: [id])
  @@id([pedidoId, lancheId])
}
```

## Variáveis de Ambiente

Arquivo `.env` na raiz de `cinema-api/`:
```
DATABASE_URL="postgresql://user:password@host:port/dbname"
JWT_SECRET="sua-chave-secreta-aqui"
```

## Comandos Prisma

```bash
npx prisma migrate dev              # cria e aplica migration
npx prisma migrate dev --name nome  # migration com nome específico
npx prisma generate                 # regenera o client após mudança no schema
npx prisma studio                   # abre interface visual do banco
```

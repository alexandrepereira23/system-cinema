# Backend — Regras de Negócio

Todas as regras são validadas nos Services. Violações lançam `BadRequestException` com mensagem em português, retornada ao frontend como `{ "message": "..." }`.

## Filmes (`filmes.service.ts`)

1. `dataInicioExibicao` não pode ser uma data passada
2. `dataFinalExibicao` não pode ser uma data passada
3. `dataFinalExibicao` deve ser >= `dataInicioExibicao`

## Sessões (`sessoes.service.ts`)

1. O filme referenciado deve existir
2. `horarioExibicao` não pode ser anterior a `dataInicioExibicao` do filme
3. `horarioExibicao` não pode ultrapassar `dataFinalExibicao` do filme
4. Não pode haver conflito de horário na mesma sala (verifica sobreposição considerando a duração do filme)

## Ingressos (`ingressos.service.ts`)

1. A sessão referenciada deve existir
2. Capacidade verificada considerando a quantidade solicitada:
   - Se esgotada: `"Capacidade da sala esgotada para esta sessao."`
   - Se disponível mas insuficiente para a quantidade: `"Apenas X ingresso(s) disponível(is) para esta sessao."`
3. `valorPago` calculado automaticamente:
   - Inteira → `valorInteira`
   - Meia → `valorMeia`
4. Se `quantidade > 1`, cria múltiplos ingressos em uma transação
5. `usuarioId` vinculado automaticamente do token JWT

## Pedidos (`pedidos.service.ts`)

1. Todos os `ingressoIds` devem existir no banco
2. `qtdMeia` calculado automaticamente (contagem de ingressos do tipo 'Meia')
3. `valorTotal` calculado automaticamente:
   - Soma dos `valorPago` dos ingressos
   - Soma de `valorUnitario × quantidade` de cada lanche
   - Arredondado a 2 casas decimais
4. `usuarioId` vinculado automaticamente do token JWT

## Auth (`auth.service.ts`)

1. Email já cadastrado → `ConflictException: 'Email ja cadastrado.'`
2. Email não encontrado ou senha incorreta → `UnauthorizedException: 'Credenciais invalidas.'`
3. Senhas armazenadas com hash bcrypt (nunca em texto puro)

## Filtragem por Dono

Aplicada em `ingressos.service.ts` e `pedidos.service.ts`:

```typescript
// CLIENTE vê apenas os seus registros
const where = user.role === 'CLIENTE' ? { usuarioId: user.id } : {};
```

- `findAll`: aplica filtro `where` na query
- `findOne`: adiciona `usuarioId` na cláusula `where` (retorna `null` se não for dono)

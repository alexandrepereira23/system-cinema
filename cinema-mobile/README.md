# cinema-mobile

Aplicativo mobile do CinemaApp para compra de ingressos, com armazenamento local e sincronização offline.

**Stack:** React Native · Expo SDK 54 · expo-router · expo-sqlite · expo-secure-store · TypeScript

> Parte do monorepo. API em `../cinema-api/` · Frontend web em `../cinema-fornt/`.

## Requisitos

- Node.js >= 18
- Expo Go (SDK 54) instalado no celular
- `cinema-api` rodando e acessível na rede local

## Configuração

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Configure o IP da máquina em `.env`:
   ```env
   EXPO_PUBLIC_API_BASE_URL=http://<SEU_IP_LOCAL>:3000
   ```
   Para descobrir seu IP local: `ipconfig` (Windows) ou `ifconfig` (Mac/Linux).

3. Inicie:
   ```bash
   npx expo start --clear
   ```

4. Escaneie o QR code com o **Expo Go** no celular.

## Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| Autenticação | Login, registro (nome, email, senha, confirmar senha), recuperação de senha via token |
| JWT | Token armazenado no SecureStore, decodificado com jwt-decode, renovação automática |
| Filmes | Listagem com busca por título, gênero e elenco |
| Sessões | Listagem com horário, sala e preço |
| Compra de ingresso | Fluxo em 4 etapas: mapa de assentos → tipo (Inteira/Meia) → lanches → pagamento simulado |
| Comprovante | Gerado localmente após a compra, compartilhável |
| Meus Ingressos | Listagem com sincronização API ↔ SQLite local |
| Perfil | Dados do usuário, diagnóstico JWT e logout |
| Offline | Ingressos ficam disponíveis no SQLite mesmo sem conexão |

## Estrutura

```
cinema-mobile/
├── app/                    # Rotas (expo-router file-based)
│   ├── (auth)/             # Login, registro, recuperação de senha
│   ├── (tabs)/             # Filmes, sessões, ingressos, perfil
│   └── compra/             # Fluxo de compra e comprovante
└── src/
    ├── components/         # Button, FormField, SeatMap, SessaoCard...
    ├── constants/          # Cores (fiel ao frontend web) e tema
    ├── contexts/           # AuthContext (JWT) e ToastContext
    ├── db/                 # expo-sqlite: schema, upsert e sync
    ├── services/           # Axios + interceptors + 6 services da API
    ├── types/              # Interfaces TypeScript da API
    └── utils/              # Formatação e validadores
```

## Variáveis de ambiente

| Variável | Descrição |
|---|---|
| `EXPO_PUBLIC_API_BASE_URL` | URL completa da API (ex: `http://192.168.1.100:3000`) |

## Armazenamento local

O app usa **expo-sqlite** para persistir pedidos e ingressos localmente:

- Ao finalizar uma compra, o pedido é salvo no SQLite
- Ao abrir "Meus Ingressos", sincroniza com `GET /pedidos` da API
- Os dados ficam disponíveis offline após a primeira sincronização

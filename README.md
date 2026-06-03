# Cinema App — Monorepo

Sistema de gerenciamento de cinema com API REST, frontend web e aplicativo mobile.

## Estrutura

```
cinnema/
├── cinema-api/      # Back-end — NestJS + Prisma + PostgreSQL
├── cinema-fornt/    # Front-end web — React + Vite + Tailwind CSS
└── cinema-mobile/   # App mobile — React Native + Expo SDK 54
```

## Como rodar (abrir 3 terminais)

### 1. API (porta 3000)
```bash
cd cinema-api
npm install
npm run start:dev
```

### 2. Frontend Web
```bash
cd cinema-fornt
npm install
npm run dev
```

### 3. App Mobile
```bash
cd cinema-mobile
npm install
npx expo start --clear
```

> No mobile, configure o IP da máquina em `cinema-mobile/.env`:
> ```
> EXPO_PUBLIC_API_BASE_URL=http://<SEU_IP_LOCAL>:3000
> ```

## Variáveis de ambiente

### cinema-api/.env
```
DATABASE_URL="postgresql://user:password@localhost:5432/cinema"
JWT_SECRET="sua-chave-secreta"
```

### cinema-mobile/.env
```
EXPO_PUBLIC_API_BASE_URL=http://<IP_DA_MAQUINA>:3000
```

## Tecnologias

| Camada | Stack |
|---|---|
| API | NestJS, Prisma ORM, PostgreSQL, JWT |
| Web | React 18, Vite, Tailwind CSS v4, Axios |
| Mobile | React Native, Expo SDK 54, expo-router, expo-sqlite |

# Frontend — Autenticação

## Armazenamento do Token

O JWT é armazenado no `localStorage`:
- `token` → o access_token retornado pelo backend
- `userNome` → nome do usuário para exibição

## AuthContext (`src/contexts/AuthContext.tsx`)

Provê para toda a aplicação:

```typescript
interface AuthContextValue {
  user: { id: number; email: string; role: string; nome?: string } | null;
  token: string | null;
  login(token: string, nome?: string): void;
  logout(): void;
  isAuthenticated: boolean;
}
```

**Ao fazer login:**
1. Chama `authService.login()` → recebe `access_token`
2. Decodifica o token com `jwtDecode` para extrair `role`
3. Salva no `localStorage` e atualiza o estado

**Ao carregar a página:**
- Verifica se existe token no `localStorage`
- Valida expiração
- Se válido, restaura o estado autenticado

## Interceptor de Requisições (`src/services/api.ts`)

Todo request HTTP automaticamente inclui o token:
```
Authorization: Bearer <token>
```

**Interceptor de resposta:**
- Se receber `401` em rotas não-auth → remove token e redireciona para `/login`
- Rotas `/auth/login` e `/auth/register` são excluídas desse comportamento

## Tratamento de Erros

Padrão usado em todos os componentes:
```typescript
catch (err) {
  toast(
    axios.isAxiosError(err)
      ? err.response?.data?.message ?? 'Mensagem fallback.'
      : 'Erro genérico.',
    'error'
  );
}
```

O backend sempre retorna `{ message: string }`, então `err.response?.data?.message` é suficiente.

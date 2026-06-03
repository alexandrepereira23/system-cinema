// app/index.tsx
import { Redirect } from 'expo-router';
import { useAuth } from '../src/contexts/AuthContext';
import Loading from '../src/components/Loading';

export default function Index() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <Loading fullScreen message="Verificando sessão..." />;

  return isAuthenticated
    ? <Redirect href="/(tabs)/filmes" />
    : <Redirect href="/(auth)/login" />;
}

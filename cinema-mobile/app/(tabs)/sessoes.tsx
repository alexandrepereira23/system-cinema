// app/(tabs)/sessoes.tsx
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Loading from '../../src/components/Loading';
import SessaoCard from '../../src/components/SessaoCard';
import { Colors } from '../../src/constants/colors';
import { Theme } from '../../src/constants/theme';
import { useAuth } from '../../src/contexts/AuthContext';
import { sessoesService } from '../../src/services/sessoes.service';
import { Sessao } from '../../src/types/api.types';

export default function SessoesScreen() {
  const { isAuthenticated } = useAuth();
  const [sessoes, setSessoes] = useState<Sessao[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSessoes = useCallback(async () => {
    try {
      setError(null);
      const data = await sessoesService.findAll();
      // Ordena por horário
      data.sort((a, b) =>
        new Date(a.horarioExibicao).getTime() - new Date(b.horarioExibicao).getTime()
      );
      setSessoes(data);
    } catch (err: any) {
      setError(err.message ?? 'Erro ao carregar sessões.');
    }
  }, []);

  useEffect(() => {
    fetchSessoes().finally(() => setLoading(false));
  }, [fetchSessoes]);

  async function handleRefresh() {
    setRefreshing(true);
    await fetchSessoes();
    setRefreshing(false);
  }

  function handleComprar(sessao: Sessao) {
    if (!isAuthenticated) {
      router.push('/(auth)/login');
      return;
    }
    router.push({
      pathname: '/compra/[sessaoId]',
      params: { sessaoId: sessao.id.toString() },
    });
  }

  if (loading) return <Loading fullScreen />;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Sessões</Text>
        <Text style={styles.subtitle}>{sessoes.length} sessão{sessoes.length !== 1 ? 'ões' : ''} disponível{sessoes.length !== 1 ? 'is' : ''}</Text>
      </View>

      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.retryText} onPress={handleRefresh}>Tentar novamente</Text>
        </View>
      )}

      <FlatList
        data={sessoes}
        keyExtractor={(s) => s.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} />
        }
        renderItem={({ item }) => (
          <SessaoCard
            sessao={item}
            onComprar={() => handleComprar(item)}
          />
        )}
        ListEmptyComponent={
          !error ? (
            <View style={styles.empty}>
  
              <Text style={styles.emptyText}>Nenhuma sessão disponível no momento.</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  header: {
    paddingHorizontal: Theme.spacing.lg,
    paddingTop: Theme.spacing.xxl,
    paddingBottom: Theme.spacing.md,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.xxl,
    fontWeight: Theme.fontWeight.extrabold,
    fontFamily: 'Inter_800ExtraBold',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
  },
  list: { paddingHorizontal: Theme.spacing.lg, paddingBottom: Theme.spacing.xl },
  empty: { alignItems: 'center', paddingTop: Theme.spacing.xxl, gap: Theme.spacing.md },
  emptyIcon: { fontSize: 48 },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.base,
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
  },
  errorBox: {
    margin: Theme.spacing.lg,
    backgroundColor: 'rgba(239,68,68,0.1)',
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(239,68,68,0.2)',
    gap: Theme.spacing.xs,
  },
  errorText: {
    color: Colors.errorLight,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },
  retryText: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_500Medium',
  },
});

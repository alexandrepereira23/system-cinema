// app/(tabs)/meus-ingressos.tsx
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import IngressoCard from '../../src/components/IngressoCard';
import Loading from '../../src/components/Loading';
import { Colors } from '../../src/constants/colors';
import { Theme } from '../../src/constants/theme';
import { getAllPedidosLocal, countLocalRecords, syncPedidos } from '../../src/db/database';
import { Pedido } from '../../src/types/api.types';

export default function MeusIngressosScreen() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncCount, setSyncCount] = useState<number | null>(null);
  const [dbCounts, setDbCounts] = useState<{ pedidos: number; ingressos: number } | null>(null);

  const loadLocal = useCallback(async () => {
    const data = await getAllPedidosLocal();
    const counts = await countLocalRecords();
    setPedidos(data);
    setDbCounts(counts);
  }, []);

  const doSync = useCallback(async () => {
    setSyncError(null);
    const result = await syncPedidos();
    if (result.error) {
      setSyncError(result.error);
    } else {
      setLastSync(new Date());
      setSyncCount(result.synced);
    }
    await loadLocal();
  }, [loadLocal]);

  useEffect(() => {
    (async () => {
      await loadLocal();
      setLoading(false);
      await doSync();
    })();
  }, []);

  async function handleRefresh() {
    setRefreshing(true);
    await doSync();
    setRefreshing(false);
  }

  if (loading) return <Loading fullScreen />;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Meus Ingressos</Text>

        {/* ─── Painel DB Sync ──────────────────────────────────────────── */}
        <View style={styles.diagBox}>
          <View style={styles.diagRow}>
            <Ionicons
              name="server-outline"
              size={13}
              color={syncError ? Colors.gold : Colors.success}
            />
            <Text style={[styles.diagLabel, { color: syncError ? Colors.gold : Colors.success }]}>
              DB Sync —
            </Text>
            {syncError ? (
              <Text style={styles.diagWarn}>Offline (usando cache local)</Text>
            ) : lastSync ? (
              <Text style={styles.diagOk}>
                Sincronizado às {lastSync.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                {syncCount !== null ? ` · ${syncCount} registro${syncCount !== 1 ? 's' : ''} da API` : ''}
              </Text>
            ) : (
              <Text style={styles.diagOk}>Sincronizando...</Text>
            )}
          </View>

          {dbCounts && (
            <View style={styles.diagRow}>
              <Ionicons name="cube-outline" size={13} color={Colors.primaryLight} />
              <Text style={styles.diagLabel}>SQLite local:</Text>
              <Text style={styles.diagValue}>
                {dbCounts.pedidos} pedido{dbCounts.pedidos !== 1 ? 's' : ''}
                {' · '}
                {dbCounts.ingressos} ingresso{dbCounts.ingressos !== 1 ? 's' : ''}
              </Text>
            </View>
          )}
        </View>
      </View>

      <FlatList
        data={pedidos}
        keyExtractor={(p) => p.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={Colors.primary}
          />
        }
        renderItem={({ item }) => (
          <IngressoCard
            pedido={item}
            onPress={() =>
              router.push({
                pathname: '/compra/comprovante/[pedidoId]',
                params: { pedidoId: item.id.toString() },
              })
            }
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Você ainda não tem ingressos.</Text>
            <Text style={styles.emptySub}>
              Vá em Sessões e compre seu primeiro ingresso!
            </Text>
          </View>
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
    gap: Theme.spacing.sm,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.xxl,
    fontWeight: Theme.fontWeight.extrabold,
    fontFamily: 'Inter_800ExtraBold',
  },

  // ─── Diagnóstico DB
  diagBox: {
    backgroundColor: Colors.card,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Theme.spacing.sm + 2,
    gap: 6,
  },
  diagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexWrap: 'wrap',
  },
  diagLabel: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_600SemiBold',
  },
  diagOk: {
    color: Colors.success,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_400Regular',
    flex: 1,
  },
  diagWarn: {
    color: Colors.gold,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_400Regular',
  },
  diagValue: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_500Medium',
  },

  list: { paddingHorizontal: Theme.spacing.lg, paddingBottom: Theme.spacing.xl },
  empty: { alignItems: 'center', paddingTop: Theme.spacing.xxl, gap: Theme.spacing.sm },
  emptyText: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.semibold,
    fontFamily: 'Inter_600SemiBold',
  },
  emptySub: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
  },
});

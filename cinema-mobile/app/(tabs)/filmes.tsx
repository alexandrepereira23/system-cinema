// app/(tabs)/filmes.tsx
import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import FilmeCard from '../../src/components/FilmeCard';
import Loading from '../../src/components/Loading';
import { Colors } from '../../src/constants/colors';
import { Theme } from '../../src/constants/theme';
import { filmesService } from '../../src/services/filmes.service';
import { Filme } from '../../src/types/api.types';

export default function FilmesScreen() {
  const [filmes, setFilmes] = useState<Filme[]>([]);
  const [filtered, setFiltered] = useState<Filme[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const fetchFilmes = useCallback(async () => {
    try {
      setError(null);
      const data = await filmesService.findAll();
      setFilmes(data);
      setFiltered(data);
    } catch (err: any) {
      setError(err.message ?? 'Erro ao carregar filmes.');
    }
  }, []);

  useEffect(() => {
    fetchFilmes().finally(() => setLoading(false));
  }, [fetchFilmes]);

  async function handleRefresh() {
    setRefreshing(true);
    await fetchFilmes();
    setRefreshing(false);
  }

  useEffect(() => {
    const q = search.toLowerCase().trim();
    if (!q) {
      setFiltered(filmes);
    } else {
      setFiltered(
        filmes.filter(
          (f) =>
            f.titulo.toLowerCase().includes(q) ||
            f.genero?.nome.toLowerCase().includes(q) ||
            (f.elenco ?? '').toLowerCase().includes(q)
        )
      );
    }
  }, [search, filmes]);

  if (loading) return <Loading fullScreen />;

  return (
    <View style={styles.screen}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Filmes</Text>
        <Text style={styles.subtitle}>{filmes.length} título{filmes.length !== 1 ? 's' : ''} em cartaz</Text>
      </View>

      {/* Busca */}
      <View style={styles.searchWrapper}>
        <TextInput
          style={styles.search}
          value={search}
          onChangeText={setSearch}
          placeholder="Buscar por título, gênero ou elenco..."
          placeholderTextColor={Colors.textMuted}
        />
      </View>

      {/* Error */}
      {error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.retryText} onPress={handleRefresh}>Tentar novamente</Text>
        </View>
      )}

      {/* Lista */}
      <FlatList
        data={filtered}
        keyExtractor={(f) => f.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={Colors.primary} />
        }
        renderItem={({ item, index }) => <FilmeCard filme={item} index={index} />}
        ListEmptyComponent={
          !error ? (
            <View style={styles.empty}>

              <Text style={styles.emptyText}>
                {search ? 'Nenhum filme encontrado para essa busca.' : 'Nenhum filme disponível.'}
              </Text>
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
  searchWrapper: {
    marginHorizontal: Theme.spacing.lg,
    marginBottom: Theme.spacing.md,
  },
  search: {
    backgroundColor: Colors.inputBg,
    borderWidth: 1,
    borderColor: Colors.inputBorder,
    borderRadius: Theme.radius.md,
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.sm,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm + 2,
    fontFamily: 'Inter_400Regular',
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

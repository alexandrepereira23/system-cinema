// src/components/FilmeCard.tsx
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { getPosterGradient, getRatingColor, Colors } from '../constants/colors';
import { Theme } from '../constants/theme';
import { Filme } from '../types/api.types';
import { formatDuration } from '../utils/format';

interface FilmeCardProps {
  filme: Filme;
  index: number;
  onPress?: () => void;
}

export default function FilmeCard({ filme, index, onPress }: FilmeCardProps) {
  const ratingColor = getRatingColor(filme.classificacaoEtaria);
  const posterColors = getPosterGradient(index);

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      {/* Poster */}
      <LinearGradient
        colors={posterColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.poster}
      >
        <Ionicons name="film" size={48} color="rgba(255,255,255,0.3)" />
      </LinearGradient>

      {/* Info */}
      <View style={styles.info}>
        <View style={styles.header}>
          <Text style={styles.titulo} numberOfLines={2}>{filme.titulo}</Text>
          <View style={[styles.ratingBadge, { backgroundColor: ratingColor + '33' }]}>
            <Text style={[styles.ratingText, { color: ratingColor }]}>
              {filme.classificacaoEtaria}
            </Text>
          </View>
        </View>

        <View style={styles.meta}>
          {filme.genero && (
            <View style={styles.tag}>
              <Text style={styles.tagText}>{filme.genero.nome}</Text>
            </View>
          )}
          <View style={styles.durationRow}>
            <Ionicons name="time-outline" size={12} color={Colors.textSecondary} />
            <Text style={styles.duration}>{formatDuration(filme.duracao)}</Text>
          </View>
        </View>

        {filme.sinopse && (
          <Text style={styles.sinopse} numberOfLines={3}>{filme.sinopse}</Text>
        )}

        {filme.elenco && (
          <Text style={styles.elenco} numberOfLines={1}>{filme.elenco}</Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    marginBottom: Theme.spacing.md,
  },
  pressed: { opacity: 0.85 },
  poster: {
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { padding: Theme.spacing.md },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.sm,
  },
  titulo: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.bold,
    fontFamily: 'Inter_700Bold',
    flex: 1,
  },
  ratingBadge: {
    borderRadius: Theme.radius.sm,
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: 2,
  },
  ratingText: {
    fontSize: Theme.fontSize.xs,
    fontWeight: Theme.fontWeight.bold,
    fontFamily: 'Inter_700Bold',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
    marginBottom: Theme.spacing.sm,
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: 'rgba(99,102,241,0.12)',
    borderRadius: Theme.radius.full,
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: 2,
  },
  tagText: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_500Medium',
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  duration: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_400Regular',
  },
  sinopse: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    lineHeight: 20,
    marginBottom: Theme.spacing.xs,
    fontFamily: 'Inter_400Regular',
  },
  elenco: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_400Regular',
  },
});

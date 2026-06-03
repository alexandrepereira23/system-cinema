// src/components/SessaoCard.tsx
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';
import { Theme } from '../constants/theme';
import { Sessao } from '../types/api.types';
import { formatCurrency, formatDateTime, isToday } from '../utils/format';
import Button from './Button';

interface SessaoCardProps {
  sessao: Sessao;
  onComprar?: () => void;
}

export default function SessaoCard({ sessao, onComprar }: SessaoCardProps) {
  const hoje = isToday(sessao.horarioExibicao);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleRow}>
          <Text style={styles.titulo} numberOfLines={1}>
            {sessao.filme?.titulo ?? `Sessão #${sessao.id}`}
          </Text>
          {hoje && (
            <View style={styles.hojeBadge}>
              <Text style={styles.hojeBadgeText}>Hoje</Text>
            </View>
          )}
        </View>
        {sessao.filme && (
          <View style={styles.ratingBadge}>
            <Text style={styles.ratingText}>{sessao.filme.classificacaoEtaria}</Text>
          </View>
        )}
      </View>

      <View style={styles.body}>
        <View style={styles.infoRow}>
          <View style={styles.labelRow}>
            <Ionicons name="time-outline" size={14} color={Colors.textSecondary} />
            <Text style={styles.label}>Horário</Text>
          </View>
          <Text style={styles.value}>{formatDateTime(sessao.horarioExibicao)}</Text>
        </View>
        <View style={styles.infoRow}>
          <View style={styles.labelRow}>
            <Ionicons name="location-outline" size={14} color={Colors.textSecondary} />
            <Text style={styles.label}>Sala</Text>
          </View>
          <Text style={styles.value}>
            {sessao.sala ? `Sala ${sessao.sala.numero}` : `#${sessao.salaId}`}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <View style={styles.labelRow}>
            <Ionicons name="ticket-outline" size={14} color={Colors.textSecondary} />
            <Text style={styles.label}>Ingresso</Text>
          </View>
          <Text style={[styles.value, styles.price]}>{formatCurrency(sessao.valorIngresso)}</Text>
        </View>
      </View>

      {onComprar && (
        <Button
          title="Comprar Ingresso"
          onPress={onComprar}
          variant="primary"
          size="sm"
          style={styles.btn}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
    gap: Theme.spacing.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: Theme.spacing.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
    flex: 1,
  },
  titulo: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.bold,
    fontFamily: 'Inter_700Bold',
    flex: 1,
  },
  hojeBadge: {
    backgroundColor: 'rgba(99,102,241,0.15)',
    borderRadius: Theme.radius.full,
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: 2,
  },
  hojeBadgeText: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_600SemiBold',
  },
  ratingBadge: {
    backgroundColor: 'rgba(245,158,11,0.15)',
    borderRadius: Theme.radius.sm,
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: 2,
  },
  ratingText: {
    color: Colors.gold,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_700Bold',
  },
  body: { gap: Theme.spacing.xs + 2 },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.xs,
  },
  label: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },
  value: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_500Medium',
  },
  price: {
    color: Colors.goldLight,
    fontFamily: 'Inter_700Bold',
  },
  btn: { marginTop: Theme.spacing.xs },
});

// src/components/IngressoCard.tsx
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';
import { Theme } from '../constants/theme';
import { Pedido } from '../types/api.types';
import { formatCurrency, formatDateTime } from '../utils/format';

interface IngressoCardProps {
  pedido: Pedido;
  onPress?: () => void;
}

export default function IngressoCard({ pedido, onPress }: IngressoCardProps) {
  const ingressoCount = pedido.ingressos.length;
  const lancheCount = pedido.lanches.length;

  const primeiroIngresso = pedido.ingressos[0]?.ingresso;
  const filmeTitulo = primeiroIngresso?.sessao?.filme?.titulo;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.header}>
        <Text style={styles.pedidoId}>Pedido #{pedido.id}</Text>
        <Text style={styles.data}>{formatDateTime(pedido.dataHora)}</Text>
      </View>

      {filmeTitulo && (
        <Text style={styles.filme} numberOfLines={1}>{filmeTitulo}</Text>
      )}

      <View style={styles.row}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{ingressoCount} ingresso{ingressoCount !== 1 ? 's' : ''}</Text>
        </View>
        {lancheCount > 0 && (
          <View style={[styles.badge, styles.badgeLanche]}>
            <Text style={styles.badgeTextLanche}>{lancheCount} lanche{lancheCount !== 1 ? 's' : ''}</Text>
          </View>
        )}
        {pedido.qtdMeia > 0 && (
          <View style={[styles.badge, styles.badgeMeia]}>
            <Text style={styles.badgeTextMeia}>{pedido.qtdMeia} meia-entrada{pedido.qtdMeia !== 1 ? 's' : ''}</Text>
          </View>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={styles.totalLabel}>Total</Text>
        <Text style={styles.total}>{formatCurrency(pedido.valorTotal)}</Text>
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
    padding: Theme.spacing.md,
    marginBottom: Theme.spacing.md,
    gap: Theme.spacing.sm,
  },
  pressed: { opacity: 0.8 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pedidoId: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.bold,
    fontFamily: 'Inter_700Bold',
  },
  data: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_400Regular',
  },
  filme: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Theme.spacing.xs,
  },
  badge: {
    backgroundColor: 'rgba(99,102,241,0.12)',
    borderRadius: Theme.radius.full,
    paddingHorizontal: Theme.spacing.sm,
    paddingVertical: 3,
  },
  badgeText: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_500Medium',
  },
  badgeLanche: { backgroundColor: 'rgba(16,185,129,0.12)' },
  badgeTextLanche: {
    color: Colors.success,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_500Medium',
  },
  badgeMeia: { backgroundColor: 'rgba(245,158,11,0.12)' },
  badgeTextMeia: {
    color: Colors.gold,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_500Medium',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Theme.spacing.sm,
  },
  totalLabel: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },
  total: {
    color: Colors.goldLight,
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.bold,
    fontFamily: 'Inter_700Bold',
  },
});

// app/compra/comprovante/[pedidoId].tsx
import * as Sharing from 'expo-sharing';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Button from '../../../src/components/Button';
import Loading from '../../../src/components/Loading';
import { Colors } from '../../../src/constants/colors';
import { Theme } from '../../../src/constants/theme';
import { getPedidoLocal, upsertPedido } from '../../../src/db/database';
import { pedidosService } from '../../../src/services/pedidos.service';
import { Pedido } from '../../../src/types/api.types';
import { formatCurrency, formatDateTime } from '../../../src/utils/format';

export default function ComprovanteScreen() {
  const { pedidoId } = useLocalSearchParams<{ pedidoId: string }>();
  const [pedido, setPedido] = useState<Pedido | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const id = Number(pedidoId);
    if (!id) {
      setError('ID do pedido inválido.');
      setLoading(false);
      return;
    }

    async function load() {
      try {
        // 1. Tenta local primeiro (offline-first)
        const local = await getPedidoLocal(id);
        if (local) {
          setPedido(local);
          setLoading(false);
          return;
        }

        // 2. Fallback à API
        const apiPedido = await pedidosService.findOne(id);
        if (apiPedido) {
          // Salva localmente para próximas consultas offline
          await upsertPedido(apiPedido);
          setPedido(apiPedido);
        } else {
          setError('Comprovante não encontrado.');
        }
      } catch (err: any) {
        setError(err.message ?? 'Erro ao carregar comprovante.');
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [pedidoId]);

  async function handleCompartilhar() {
    if (!pedido) return;
    const ingressoTexto = pedido.ingressos
      .map((pi) => {
        const ing = pi.ingresso;
        return ing
          ? `  • Assento ${ing.poltrona ?? 'N/A'} — ${ing.tipo} — ${formatCurrency(ing.valorPago)}`
          : `  • Ingresso #${pi.ingressoId}`;
      })
      .join('\n');

    const lancheTexto = pedido.lanches
      .map((pl) => {
        const l = pl.lanche;
        return l
          ? `  • ${l.nome} × ${pl.quantidade} — ${formatCurrency(l.valorUnitario * pl.quantidade)}`
          : `  • Lanche #${pl.lancheId}`;
      })
      .join('\n');

    const texto = [
      'CinemaApp — Comprovante de Compra',
      '══════════════════════════════',
      `Pedido #${pedido.id}`,
      `Data: ${formatDateTime(pedido.dataHora)}`,
      '',
      'Ingressos:',
      ingressoTexto || '  (nenhum)',
      pedido.lanches.length > 0 ? `\nLanches:\n${lancheTexto}` : '',
      '',
      `Total: ${formatCurrency(pedido.valorTotal)}`,
      '══════════════════════════════',
      'Obrigado pela sua compra!',
    ]
      .filter((l) => l !== undefined)
      .join('\n');

    await Share.share({ message: texto, title: `Comprovante #${pedido.id}` });
  }

  if (loading) return <Loading fullScreen message="Carregando comprovante..." />;

  if (error || !pedido) {
    return (
      <View style={styles.screen}>
        <Text style={styles.errorText}>{error ?? 'Comprovante não disponível.'}</Text>
        <Button title="Voltar" onPress={() => router.replace('/(tabs)/meus-ingressos')} variant="secondary" />
      </View>
    );
  }

  const primeiroIngresso = pedido.ingressos[0]?.ingresso;
  const filmeTitulo = primeiroIngresso?.sessao?.filme?.titulo;
  const horario = primeiroIngresso?.sessao?.horarioExibicao;
  const sala = primeiroIngresso?.sessao?.sala;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Cabeçalho do comprovante */}
      <LinearGradient
        colors={Colors.gradientSuccess}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.successBanner}
      >
        <Ionicons name="checkmark-circle" size={48} color={Colors.white} />
        <Text style={styles.successTitle}>Compra Confirmada!</Text>
        <Text style={styles.successSub}>Seu pedido foi processado com sucesso</Text>
      </LinearGradient>

      {/* Ticket visual */}
      <View style={styles.ticket}>
        {/* Topo do ticket */}
        <View style={styles.ticketHeader}>
          <Text style={styles.ticketLogo}>CinemaApp</Text>
          <Text style={styles.ticketPedido}>Pedido #{pedido.id}</Text>
        </View>

        <View style={styles.divider} />

        {/* Info do filme */}
        {filmeTitulo && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>FILME</Text>
            <Text style={styles.sectionValue}>{filmeTitulo}</Text>
          </View>
        )}
        {horario && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>DATA / HORÁRIO</Text>
            <Text style={styles.sectionValue}>{formatDateTime(horario)}</Text>
          </View>
        )}
        {sala && (
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>SALA</Text>
            <Text style={styles.sectionValue}>Sala {sala.numero}</Text>
          </View>
        )}

        <View style={styles.divider} />

        {/* Ingressos */}
        <Text style={styles.sectionTitle}>Ingressos</Text>
        {pedido.ingressos.map((pi, i) => {
          const ing = pi.ingresso;
          return (
            <View key={i} style={styles.itemRow}>
              <Text style={styles.itemLabel}>
                {ing ? `Assento ${ing.poltrona ?? '—'} · ${ing.tipo}` : `Ingresso #${pi.ingressoId}`}
              </Text>
              <Text style={styles.itemValue}>
                {ing ? formatCurrency(ing.valorPago) : '—'}
              </Text>
            </View>
          );
        })}

        {/* Lanches */}
        {pedido.lanches.length > 0 && (
          <>
            <View style={[styles.divider, { marginVertical: Theme.spacing.sm }]} />
            <Text style={styles.sectionTitle}>Lanches</Text>
            {pedido.lanches.map((pl, i) => {
              const l = pl.lanche;
              return (
                <View key={i} style={styles.itemRow}>
                  <Text style={styles.itemLabel}>
                    {l ? `${l.nome} × ${pl.quantidade}` : `Lanche #${pl.lancheId} × ${pl.quantidade}`}
                  </Text>
                  <Text style={styles.itemValue}>
                    {l ? formatCurrency(l.valorUnitario * pl.quantidade) : '—'}
                  </Text>
                </View>
              );
            })}
          </>
        )}

        {/* Total */}
        <View style={styles.totalArea}>
          <View style={styles.totalLine} />
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>TOTAL PAGO</Text>
            <Text style={styles.totalValue}>{formatCurrency(pedido.valorTotal)}</Text>
          </View>
        </View>

        {/* Rodapé do ticket */}
        <View style={styles.ticketFooter}>
          <Text style={styles.ticketFooterText}>
            {formatDateTime(pedido.dataHora)}
          </Text>
          <Text style={styles.ticketFooterText}>Obrigado pela preferência!</Text>
        </View>

        {/* Picote decorativo */}
        <View style={styles.picote}>
          {Array.from({ length: 20 }).map((_, i) => (
            <View key={i} style={styles.picoteDot} />
          ))}
        </View>
      </View>

      {/* Ações */}
      <View style={styles.actions}>
        <Button
          title="Compartilhar"
          onPress={handleCompartilhar}
          variant="secondary"
          fullWidth
        />
        <Button
          title="Ver meus ingressos"
          onPress={() => router.replace('/(tabs)/meus-ingressos')}
          variant="primary"
          fullWidth
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Theme.spacing.lg, gap: Theme.spacing.lg, paddingBottom: Theme.spacing.xxl },

  successBanner: {
    borderRadius: Theme.radius.lg,
    padding: Theme.spacing.xl,
    alignItems: 'center',
    gap: Theme.spacing.sm,
  },

  successTitle: {
    color: Colors.white,
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.extrabold,
    fontFamily: 'Inter_800ExtraBold',
  },
  successSub: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },

  ticket: {
    backgroundColor: Colors.card,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  ticketHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Theme.spacing.md,
    backgroundColor: Colors.modal,
  },
  ticketLogo: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.base,
    fontWeight: Theme.fontWeight.bold,
    fontFamily: 'Inter_700Bold',
  },
  ticketPedido: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: Theme.spacing.md,
    marginVertical: Theme.spacing.sm,
  },
  section: {
    paddingHorizontal: Theme.spacing.md,
    gap: 2,
  },
  sectionLabel: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.xs,
    letterSpacing: 1,
    fontFamily: 'Inter_600SemiBold',
  },
  sectionValue: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.base,
    fontWeight: Theme.fontWeight.semibold,
    fontFamily: 'Inter_600SemiBold',
  },
  sectionTitle: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.semibold,
    paddingHorizontal: Theme.spacing.md,
    marginBottom: Theme.spacing.xs,
    fontFamily: 'Inter_600SemiBold',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: 4,
  },
  itemLabel: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
    flex: 1,
  },
  itemValue: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_500Medium',
  },
  totalArea: {
    marginHorizontal: Theme.spacing.md,
    marginTop: Theme.spacing.sm,
  },
  totalLine: { height: 1, backgroundColor: Colors.border, marginBottom: Theme.spacing.sm },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  totalLabel: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.xs,
    letterSpacing: 1,
    fontFamily: 'Inter_600SemiBold',
  },
  totalValue: {
    color: Colors.goldLight,
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.extrabold,
    fontFamily: 'Inter_800ExtraBold',
  },
  ticketFooter: {
    alignItems: 'center',
    padding: Theme.spacing.md,
    gap: 4,
  },
  ticketFooterText: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_400Regular',
  },
  picote: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: Theme.spacing.xs,
    paddingBottom: Theme.spacing.xs,
  },
  picoteDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.bg,
  },

  actions: { gap: Theme.spacing.sm },
  errorText: {
    color: Colors.errorLight,
    textAlign: 'center',
    padding: Theme.spacing.lg,
    fontFamily: 'Inter_400Regular',
  },
});

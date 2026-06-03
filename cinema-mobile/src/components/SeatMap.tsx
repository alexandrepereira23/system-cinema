// src/components/SeatMap.tsx
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';
import { Theme } from '../constants/theme';

const SEAT_SIZE = 38;
const SEAT_GAP = 6;
const COLS = 8;

interface SeatMapProps {
  poltronas: number[];
  ocupadas: number[];
  selecionada: number | null;
  onSelect: (poltrona: number) => void;
}

export default function SeatMap({ poltronas, ocupadas, selecionada, onSelect }: SeatMapProps) {
  if (poltronas.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Nenhuma poltrona cadastrada para esta sala.</Text>
      </View>
    );
  }

  const rows: number[][] = [];
  for (let i = 0; i < poltronas.length; i += COLS) {
    rows.push(poltronas.slice(i, i + COLS));
  }

  return (
    <View style={styles.wrapper}>
      {/* Tela */}
      <View style={styles.screen}>
        <Text style={styles.screenText}>TELA</Text>
      </View>

      {/* Legenda */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.card, borderColor: Colors.primary }]} />
          <Text style={styles.legendText}>Disponível</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: Colors.primary }]} />
          <Text style={styles.legendText}>Selecionado</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#333344' }]} />
          <Text style={styles.legendText}>Ocupado</Text>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.grid}>
          {rows.map((row, rowIdx) => (
            <View key={rowIdx} style={styles.row}>
              {row.map((poltrona) => {
                const isOcupada = ocupadas.includes(poltrona);
                const isSelecionada = selecionada === poltrona;

                return (
                  <Pressable
                    key={poltrona}
                    onPress={() => !isOcupada && onSelect(poltrona)}
                    disabled={isOcupada}
                    style={[
                      styles.seat,
                      isOcupada && styles.seatOcupado,
                      isSelecionada && styles.seatSelecionado,
                    ]}
                  >
                    <Text style={[
                      styles.seatText,
                      isOcupada && styles.seatTextOcupado,
                      isSelecionada && styles.seatTextSelecionado,
                    ]}>
                      {poltrona}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: Theme.spacing.md },
  screen: {
    height: 32,
    backgroundColor: 'rgba(99,102,241,0.1)',
    borderRadius: Theme.radius.sm,
    borderWidth: 1,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: Theme.spacing.md,
  },
  screenText: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.xs,
    fontWeight: Theme.fontWeight.semibold,
    letterSpacing: 4,
    fontFamily: 'Inter_600SemiBold',
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Theme.spacing.md,
  },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: Theme.spacing.xs },
  legendDot: {
    width: 14,
    height: 14,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  legendText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_400Regular',
  },
  scroll: { paddingHorizontal: Theme.spacing.md },
  grid: { gap: SEAT_GAP },
  row: { flexDirection: 'row', gap: SEAT_GAP },
  seat: {
    width: SEAT_SIZE,
    height: SEAT_SIZE,
    borderRadius: Theme.radius.sm,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  seatOcupado: {
    backgroundColor: '#333344',
    borderColor: '#444455',
  },
  seatSelecionado: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primaryLight,
  },
  seatText: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.xs,
    fontWeight: Theme.fontWeight.medium,
    fontFamily: 'Inter_500Medium',
  },
  seatTextOcupado: { color: '#666677' },
  seatTextSelecionado: { color: Colors.white, fontWeight: Theme.fontWeight.bold },
  empty: {
    alignItems: 'center',
    padding: Theme.spacing.xl,
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },
});

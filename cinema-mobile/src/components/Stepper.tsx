// src/components/Stepper.tsx
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors } from '../constants/colors';
import { Theme } from '../constants/theme';

interface StepperProps {
  value: number;
  onIncrement: () => void;
  onDecrement: () => void;
  min?: number;
  max?: number;
}

export default function Stepper({ value, onIncrement, onDecrement, min = 0, max = 99 }: StepperProps) {
  return (
    <View style={styles.container}>
      <Pressable
        onPress={onDecrement}
        disabled={value <= min}
        style={[styles.btn, value <= min && styles.disabled]}
        hitSlop={8}
      >
        <Text style={styles.btnText}>−</Text>
      </Pressable>
      <Text style={styles.value}>{value}</Text>
      <Pressable
        onPress={onIncrement}
        disabled={value >= max}
        style={[styles.btn, value >= max && styles.disabled]}
        hitSlop={8}
      >
        <Text style={styles.btnText}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Theme.spacing.sm,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: Theme.spacing.xs,
    paddingVertical: 2,
  },
  btn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Theme.radius.full,
    backgroundColor: 'rgba(99,102,241,0.15)',
  },
  btnText: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.lg,
    lineHeight: Theme.fontSize.lg + 2,
    fontWeight: Theme.fontWeight.bold,
  },
  value: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.semibold,
    minWidth: 24,
    textAlign: 'center',
    fontFamily: 'Inter_600SemiBold',
  },
  disabled: { opacity: 0.3 },
});

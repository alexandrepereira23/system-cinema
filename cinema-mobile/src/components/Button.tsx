// src/components/Button.tsx
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { Colors } from '../constants/colors';
import { Theme } from '../constants/theme';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'gold';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
}

export default function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  fullWidth = false,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const heights: Record<Size, number> = { sm: 36, md: 48, lg: 54 };
  const fontSizes: Record<Size, number> = {
    sm: Theme.fontSize.sm,
    md: Theme.fontSize.base,
    lg: Theme.fontSize.md,
  };

  if (variant === 'primary') {
    return (
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        style={[fullWidth && styles.fullWidth, style]}
      >
        {({ pressed }) => (
          <LinearGradient
            colors={Colors.gradientPrimary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[
              styles.base,
              { height: heights[size], opacity: pressed || isDisabled ? 0.7 : 1 },
            ]}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} size="small" />
            ) : (
              <Text style={[styles.textLight, { fontSize: fontSizes[size] }]}>{title}</Text>
            )}
          </LinearGradient>
        )}
      </Pressable>
    );
  }

  if (variant === 'gold') {
    return (
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        style={[fullWidth && styles.fullWidth, style]}
      >
        {({ pressed }) => (
          <LinearGradient
            colors={Colors.gradientGold}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[
              styles.base,
              { height: heights[size], opacity: pressed || isDisabled ? 0.7 : 1 },
            ]}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} size="small" />
            ) : (
              <Text style={[styles.textLight, { fontSize: fontSizes[size] }]}>{title}</Text>
            )}
          </LinearGradient>
        )}
      </Pressable>
    );
  }

  if (variant === 'danger') {
    return (
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        style={[fullWidth && styles.fullWidth, style]}
      >
        {({ pressed }) => (
          <LinearGradient
            colors={Colors.gradientDanger}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[
              styles.base,
              { height: heights[size], opacity: pressed || isDisabled ? 0.7 : 1 },
            ]}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} size="small" />
            ) : (
              <Text style={[styles.textLight, { fontSize: fontSizes[size] }]}>{title}</Text>
            )}
          </LinearGradient>
        )}
      </Pressable>
    );
  }

  // secondary e ghost
  const bgColors: Record<string, string> = {
    secondary: 'rgba(255,255,255,0.07)',
    ghost: Colors.transparent,
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={[fullWidth && styles.fullWidth, style]}
    >
      {({ pressed }) => (
        <Text
          style={[
            styles.base,
            {
              height: heights[size],
              backgroundColor: bgColors[variant] ?? 'transparent',
              borderWidth: variant === 'secondary' ? 1 : 0,
              borderColor: Colors.borderLight,
              color: Colors.textPrimary,
              fontSize: fontSizes[size],
              opacity: pressed || isDisabled ? 0.6 : 1,
            },
          ]}
        >
          {loading ? '...' : title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Theme.radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Theme.spacing.lg,
    flexDirection: 'row',
    gap: Theme.spacing.sm,
  },
  textLight: {
    color: Colors.white,
    fontWeight: Theme.fontWeight.semibold,
    fontFamily: 'Inter_600SemiBold',
  },
  fullWidth: {
    width: '100%',
  },
});

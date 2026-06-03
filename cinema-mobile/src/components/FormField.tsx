// src/components/FormField.tsx
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { Colors } from '../constants/colors';
import { Theme } from '../constants/theme';

interface FormFieldProps extends TextInputProps {
  label: string;
  error?: string | null;
  secureToggle?: boolean;
}

export default function FormField({
  label,
  error,
  secureToggle,
  secureTextEntry,
  style,
  ...props
}: FormFieldProps) {
  const [hidden, setHidden] = useState(secureTextEntry ?? false);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrapper}>
        <TextInput
          {...props}
          secureTextEntry={hidden}
          style={[
            styles.input,
            error ? styles.inputError : null,
            style,
          ]}
          placeholderTextColor={Colors.textMuted}
        />
        {secureToggle && (
          <Pressable
            onPress={() => setHidden((h) => !h)}
            style={styles.eyeBtn}
            hitSlop={8}
          >
            <Ionicons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={18}
              color={Colors.textMuted}
            />
          </Pressable>
        )}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: Theme.spacing.xs },
  label: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.medium,
    fontFamily: 'Inter_500Medium',
  },
  inputWrapper: { position: 'relative' },
  input: {
    backgroundColor: Colors.inputBg,
    borderWidth: 1,
    borderColor: Colors.inputBorder,
    borderRadius: Theme.radius.sm,
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.base,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm + 4,
    fontFamily: 'Inter_400Regular',
  },
  inputError: {
    borderColor: Colors.error,
  },
  error: {
    color: Colors.errorLight,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_400Regular',
  },
  eyeBtn: {
    position: 'absolute',
    right: Theme.spacing.md,
    top: '50%',
    transform: [{ translateY: -9 }],
  },
});

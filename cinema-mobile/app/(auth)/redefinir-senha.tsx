// app/(auth)/redefinir-senha.tsx
import { router, useLocalSearchParams } from 'expo-router';
import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Button from '../../src/components/Button';
import FormField from '../../src/components/FormField';
import { Colors } from '../../src/constants/colors';
import { Theme } from '../../src/constants/theme';
import { useToast } from '../../src/contexts/ToastContext';
import { authService } from '../../src/services/auth.service';
import { validatePassword, validatePasswordMatch } from '../../src/utils/validators';

export default function RedefinirSenhaScreen() {
  const { token: tokenParam } = useLocalSearchParams<{ token?: string }>();
  const { showError, showSuccess } = useToast();

  const [token, setToken] = useState(tokenParam ?? '');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    token?: string;
    novaSenha?: string;
    confirmar?: string;
  }>({});

  function validate(): boolean {
    const errs: typeof errors = {};
    if (!token.trim()) errs.token = 'Token é obrigatório.';
    const senhaErr = validatePassword(novaSenha);
    if (senhaErr) errs.novaSenha = senhaErr;
    const confirmErr = validatePasswordMatch(novaSenha, confirmar);
    if (confirmErr) errs.confirmar = confirmErr;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleRedefinir() {
    if (!validate()) return;
    setLoading(true);
    try {
      await authService.resetPassword(token.trim(), novaSenha);
      showSuccess('Senha redefinida com sucesso!');
      router.replace('/(auth)/login');
    } catch (err: any) {
      showError(err.message ?? 'Erro ao redefinir senha.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Voltar</Text>
        </Pressable>

        <View style={styles.card}>
          <Ionicons name="lock-closed-outline" size={40} color={Colors.primaryLight} style={styles.icon} />
          <Text style={styles.title}>Redefinir senha</Text>
          <Text style={styles.subtitle}>Digite o token recebido e a nova senha.</Text>

          <View style={styles.form}>
            <FormField
              label="Token de redefinição"
              value={token}
              onChangeText={setToken}
              placeholder="Cole o token aqui"
              autoCapitalize="none"
              error={errors.token}
            />
            <FormField
              label="Nova senha"
              value={novaSenha}
              onChangeText={setNovaSenha}
              secureTextEntry
              secureToggle
              placeholder="Mínimo 6 caracteres"
              error={errors.novaSenha}
            />
            <FormField
              label="Confirmar nova senha"
              value={confirmar}
              onChangeText={(t) => {
                setConfirmar(t);
                if (t && t !== novaSenha) {
                  setErrors((e) => ({ ...e, confirmar: 'As senhas não coincidem.' }));
                } else {
                  setErrors((e) => ({ ...e, confirmar: undefined }));
                }
              }}
              secureTextEntry
              secureToggle
              placeholder="Repita a nova senha"
              error={errors.confirmar}
            />
          </View>

          <Button
            title="Redefinir senha"
            onPress={handleRedefinir}
            loading={loading}
            fullWidth
            size="lg"
            style={styles.btn}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.bg },
  container: {
    flexGrow: 1,
    padding: Theme.spacing.lg,
    gap: Theme.spacing.lg,
    paddingTop: Theme.spacing.xxl,
  },
  backBtn: { alignSelf: 'flex-start' },
  backText: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.base,
    fontFamily: 'Inter_500Medium',
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Theme.spacing.lg,
    gap: Theme.spacing.md,
  },
  icon: { alignSelf: 'center' },
  title: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.bold,
    textAlign: 'center',
    fontFamily: 'Inter_700Bold',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
    fontFamily: 'Inter_400Regular',
  },
  form: { gap: Theme.spacing.md },
  btn: { marginTop: Theme.spacing.xs },
});

// app/(auth)/esqueci-senha.tsx
import { router } from 'expo-router';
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
import { validateEmail } from '../../src/utils/validators';

export default function EsqueciSenhaScreen() {
  const { showError, showSuccess } = useToast();

  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [tokenGerado, setTokenGerado] = useState<string | null>(null);

  function validate(): boolean {
    const err = validateEmail(email);
    setEmailError(err);
    return !err;
  }

  async function handleEnviar() {
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email.trim());
      setTokenGerado(res.resetToken);
      showSuccess('Token gerado! Use-o para redefinir sua senha.');
    } catch (err: any) {
      showError(err.message ?? 'Erro ao solicitar redefinição.');
    } finally {
      setLoading(false);
    }
  }

  function irParaRedefinir() {
    if (tokenGerado) {
      router.push({ pathname: '/(auth)/redefinir-senha', params: { token: tokenGerado } });
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        {/* Botão voltar */}
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>← Voltar</Text>
        </Pressable>

        <View style={styles.card}>
          <Ionicons name="key-outline" size={40} color={Colors.primaryLight} style={styles.icon} />
          <Text style={styles.title}>Esqueceu a senha?</Text>
          <Text style={styles.subtitle}>
            Informe seu e-mail cadastrado para receber o token de redefinição.
          </Text>

          <FormField
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="seu@email.com"
            error={emailError}
            editable={!tokenGerado}
          />

          {!tokenGerado ? (
            <Button
              title="Enviar token"
              onPress={handleEnviar}
              loading={loading}
              fullWidth
              size="lg"
              style={styles.btn}
            />
          ) : (
            <View style={styles.tokenCard}>
              <Text style={styles.tokenLabel}>Seu token de redefinição:</Text>
              <Text style={styles.token} selectable>{tokenGerado}</Text>
              <Text style={styles.tokenHint}>
                (Em produção, este token seria enviado por e-mail.)
              </Text>
              <Button
                title="Redefinir minha senha"
                onPress={irParaRedefinir}
                fullWidth
                size="lg"
                style={styles.btn}
              />
            </View>
          )}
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
  btn: { marginTop: Theme.spacing.xs },
  tokenCard: {
    backgroundColor: 'rgba(99,102,241,0.08)',
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: 'rgba(99,102,241,0.2)',
    padding: Theme.spacing.md,
    gap: Theme.spacing.sm,
  },
  tokenLabel: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },
  token: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_500Medium',
    backgroundColor: Colors.modal,
    borderRadius: Theme.radius.sm,
    padding: Theme.spacing.sm,
  },
  tokenHint: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.xs,
    fontStyle: 'italic',
    fontFamily: 'Inter_400Regular',
  },
});

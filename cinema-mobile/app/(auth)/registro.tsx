// app/(auth)/registro.tsx
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, router } from 'expo-router';
import React, { useState } from 'react';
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
import {
  validateEmail,
  validatePassword,
  validatePasswordMatch,
  validateRequired,
} from '../../src/utils/validators';

export default function RegistroScreen() {
  const { showError, showSuccess } = useToast();

  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmar, setConfirmar] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    nome?: string;
    email?: string;
    senha?: string;
    confirmar?: string;
  }>({});

  function validate(): boolean {
    const errs: typeof errors = {};
    const nomeErr = validateRequired(nome, 'Nome');
    if (nomeErr) errs.nome = nomeErr;
    const emailErr = validateEmail(email);
    if (emailErr) errs.email = emailErr;
    const senhaErr = validatePassword(senha);
    if (senhaErr) errs.senha = senhaErr;
    const confirmErr = validatePasswordMatch(senha, confirmar);
    if (confirmErr) errs.confirmar = confirmErr;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleRegistro() {
    if (!validate()) return;
    setLoading(true);
    try {
      await authService.register({
        nome: nome.trim(),
        email: email.trim(),
        senha,
        role: 'CLIENTE',
      });
      showSuccess('Conta criada com sucesso! Faça login.');
      router.replace('/(auth)/login');
    } catch (err: any) {
      showError(err.message ?? 'Erro ao criar conta.');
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
        {/* Cabeçalho */}
        <View style={styles.logoArea}>
          <LinearGradient colors={Colors.gradientPrimary} style={styles.logoCircle}>
            <Ionicons name="film" size={32} color={Colors.white} />
          </LinearGradient>
          <Text style={styles.appName}>CinemaApp</Text>
        </View>

        {/* Formulário */}
        <View style={styles.card}>
          <Text style={styles.title}>Criar conta</Text>
          <Text style={styles.subtitle}>Preencha seus dados para se cadastrar</Text>

          <View style={styles.form}>
            <FormField
              label="Nome completo"
              value={nome}
              onChangeText={setNome}
              placeholder="Seu nome"
              autoCapitalize="words"
              error={errors.nome}
            />
            <FormField
              label="E-mail"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              placeholder="seu@email.com"
              error={errors.email}
            />
            <FormField
              label="Senha"
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
              secureToggle
              placeholder="Mínimo 6 caracteres"
              error={errors.senha}
            />
            <FormField
              label="Confirmar senha"
              value={confirmar}
              onChangeText={(t) => {
                setConfirmar(t);
                // Validação em tempo real ao confirmar senha
                if (t && t !== senha) {
                  setErrors((e) => ({ ...e, confirmar: 'As senhas não coincidem.' }));
                } else {
                  setErrors((e) => ({ ...e, confirmar: undefined }));
                }
              }}
              secureTextEntry
              secureToggle
              placeholder="Repita a senha"
              error={errors.confirmar}
            />
          </View>

          <Button
            title="Criar conta"
            onPress={handleRegistro}
            loading={loading}
            fullWidth
            size="lg"
            style={styles.btn}
          />

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Já tem conta? </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable>
                <Text style={styles.loginLink}>Entrar</Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.bg },
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: Theme.spacing.lg,
    gap: Theme.spacing.xl,
  },
  logoArea: { alignItems: 'center', gap: Theme.spacing.sm },
  logoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoIcon: { fontSize: 32 },
  appName: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.extrabold,
    fontFamily: 'Inter_800ExtraBold',
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Theme.spacing.lg,
    gap: Theme.spacing.md,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.bold,
    fontFamily: 'Inter_700Bold',
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },
  form: { gap: Theme.spacing.md },
  btn: { marginTop: Theme.spacing.xs },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },
  loginLink: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.semibold,
    fontFamily: 'Inter_600SemiBold',
  },
});

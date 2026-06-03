// app/(auth)/login.tsx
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
import { Colors } from '../../src/constants/colors';
import { Theme } from '../../src/constants/theme';
import { useAuth } from '../../src/contexts/AuthContext';
import { useToast } from '../../src/contexts/ToastContext';
import { authService } from '../../src/services/auth.service';
import Button from '../../src/components/Button';
import FormField from '../../src/components/FormField';
import { validateEmail, validatePassword } from '../../src/utils/validators';

export default function LoginScreen() {
  const { login } = useAuth();
  const { showError } = useToast();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [errors, setErrors] = useState<{ email?: string; senha?: string }>({});
  const [loading, setLoading] = useState(false);

  function validate(): boolean {
    const errs: typeof errors = {};
    const emailErr = validateEmail(email);
    if (emailErr) errs.email = emailErr;
    const senhaErr = validatePassword(senha);
    if (senhaErr) errs.senha = senhaErr;
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleLogin() {
    if (!validate()) return;
    setLoading(true);
    try {
      const { access_token } = await authService.login({ email: email.trim(), senha });
      await login(access_token);
      router.replace('/(tabs)/filmes');
    } catch (err: any) {
      showError(err.message ?? 'Erro ao fazer login.');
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
        {/* Logo */}
        <View style={styles.logoArea}>
          <LinearGradient
            colors={Colors.gradientPrimary}
            style={styles.logoCircle}
          >
            <Ionicons name="film" size={36} color={Colors.white} />
          </LinearGradient>
          <Text style={styles.appName}>CinemaApp</Text>
          <Text style={styles.appSub}>Sua experiência no cinema</Text>
        </View>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.title}>Entrar</Text>
          <Text style={styles.subtitle}>Bem-vindo de volta!</Text>

          <View style={styles.form}>
            <FormField
              label="E-mail"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              placeholder="seu@email.com"
              error={errors.email}
            />
            <FormField
              label="Senha"
              value={senha}
              onChangeText={setSenha}
              secureTextEntry
              secureToggle
              placeholder="Sua senha"
              error={errors.senha}
            />
          </View>

          <Link href="/(auth)/esqueci-senha" asChild>
            <Pressable style={styles.forgotLink}>
              <Text style={styles.forgotText}>Esqueci minha senha</Text>
            </Pressable>
          </Link>

          <Button
            title="Entrar"
            onPress={handleLogin}
            loading={loading}
            fullWidth
            size="lg"
            style={styles.btn}
          />

          <View style={styles.registerRow}>
            <Text style={styles.registerText}>Não tem conta? </Text>
            <Link href="/(auth)/registro" asChild>
              <Pressable>
                <Text style={styles.registerLink}>Criar conta</Text>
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
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

  appName: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.xxl,
    fontWeight: Theme.fontWeight.extrabold,
    fontFamily: 'Inter_800ExtraBold',
  },
  appSub: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.base,
    fontFamily: 'Inter_400Regular',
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
  forgotLink: { alignSelf: 'flex-end' },
  forgotText: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_500Medium',
  },
  btn: { marginTop: Theme.spacing.xs },
  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  registerText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },
  registerLink: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.semibold,
    fontFamily: 'Inter_600SemiBold',
  },
});

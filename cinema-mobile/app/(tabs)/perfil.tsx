// app/(tabs)/perfil.tsx
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Button from '../../src/components/Button';
import { Colors } from '../../src/constants/colors';
import { Theme } from '../../src/constants/theme';
import { useAuth } from '../../src/contexts/AuthContext';
import { useToast } from '../../src/contexts/ToastContext';
import { clearLocalData } from '../../src/db/database';

export default function PerfilScreen() {
  const { user, token, tokenPayload, logout } = useAuth();
  const { showSuccess } = useToast();
  const [loading, setLoading] = useState(false);
  const [showToken, setShowToken] = useState(false);

  const isCliente = user?.role === 'CLIENTE';

  // Calcula tempo restante do token
  const tokenExpDate = tokenPayload ? new Date(tokenPayload.exp * 1000) : null;
  const tokenIssuedDate = tokenPayload ? new Date(tokenPayload.iat * 1000) : null;
  const tokenExpired = tokenExpDate ? tokenExpDate < new Date() : false;
  const tokenMinutesLeft = tokenExpDate
    ? Math.max(0, Math.floor((tokenExpDate.getTime() - Date.now()) / 60000))
    : 0;

  async function handleLogout() {
    Alert.alert(
      'Sair da conta',
      'Tem certeza que deseja sair? Seus ingressos ficam salvos no dispositivo.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: async () => {
            setLoading(true);
            try {
              await clearLocalData();
              await logout();
              showSuccess('Até logo!');
              router.replace('/(auth)/login');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  }

  if (!user) {
    return (
      <View style={styles.screen}>
        <Text style={styles.notAuthText}>Você não está autenticado.</Text>
        <Button title="Ir para o login" onPress={() => router.replace('/(auth)/login')} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Avatar */}
      <View style={styles.avatarArea}>
        <LinearGradient
          colors={isCliente ? Colors.gradientPrimary : ['#8b5cf6', '#6b21a8']}
          style={styles.avatar}
        >
          <Ionicons name="person" size={40} color={Colors.white} />
        </LinearGradient>
        <Text style={styles.nome}>{user.nome ?? user.email}</Text>
        <View style={[styles.roleBadge, isCliente ? styles.roleBadgeCliente : styles.roleBadgeFuncionario]}>
          <Text style={[styles.roleText, isCliente ? styles.roleTextCliente : styles.roleTextFuncionario]}>
            {isCliente ? 'Cliente' : 'Funcionário'}
          </Text>
        </View>
      </View>

      {/* Dados da conta */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Dados da conta</Text>
        <InfoRow label="Nome" value={user.nome ?? '—'} />
        <View style={styles.separator} />
        <InfoRow label="E-mail" value={user.email} />
        <View style={styles.separator} />
        <InfoRow label="Perfil" value={isCliente ? 'Cliente' : 'Funcionário'} />
        <View style={styles.separator} />
        <InfoRow label="ID do usuário" value={`#${user.id}`} />
      </View>

      {/* ─── Diagnóstico JWT ──────────────────────────────────────────────── */}
      <View style={styles.diagCard}>
        <View style={styles.diagHeader}>
          <View style={styles.diagTitleRow}>
            <Ionicons name="shield-checkmark-outline" size={16} color={Colors.primaryLight} />
            <Text style={styles.diagTitle}>JWT — Diagnóstico</Text>
          </View>
          <View style={[styles.statusDot, { backgroundColor: tokenExpired ? Colors.error : Colors.success }]} />
          <Text style={[styles.statusText, { color: tokenExpired ? Colors.error : Colors.success }]}>
            {tokenExpired ? 'Expirado' : 'Válido'}
          </Text>
        </View>

        {tokenPayload && (
          <>
            <View style={styles.diagSeparator} />
            <InfoRow label="Origem (sub)" value={`usuário #${tokenPayload.sub}`} mono />
            <InfoRow label="E-mail no token" value={tokenPayload.email} mono />
            <InfoRow label="Papel (role)" value={tokenPayload.role} mono />
            <InfoRow
              label="Emitido em"
              value={tokenIssuedDate?.toLocaleString('pt-BR') ?? '—'}
              mono
            />
            <InfoRow
              label="Expira em"
              value={tokenExpDate?.toLocaleString('pt-BR') ?? '—'}
              mono
              valueColor={tokenExpired ? Colors.error : Colors.success}
            />
            <InfoRow
              label="Tempo restante"
              value={tokenExpired ? 'Expirado' : `${tokenMinutesLeft} min`}
              mono
              valueColor={tokenMinutesLeft < 10 ? Colors.gold : Colors.success}
            />
          </>
        )}

        <View style={styles.diagSeparator} />

        {/* Token bruto (expansível) */}
        <Text
          style={styles.showTokenBtn}
          onPress={() => setShowToken((v) => !v)}
        >
          {showToken ? 'Ocultar token bruto' : 'Ver token bruto'}
        </Text>
        {showToken && token && (
          <Text style={styles.tokenRaw} selectable numberOfLines={4}>
            {token}
          </Text>
        )}

        <View style={styles.diagSeparator} />
        <Text style={styles.diagHint}>
          O token é armazenado no SecureStore do dispositivo e enviado automaticamente em cada requisição autenticada no header Authorization: Bearer.
        </Text>
      </View>

      {/* Ações */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Conta</Text>
        <Button
          title="Alterar senha"
          onPress={() => router.push('/(auth)/esqueci-senha')}
          variant="secondary"
          fullWidth
        />
      </View>

      {/* Sair */}
      <View style={styles.logoutArea}>
        <Button
          title={loading ? 'Saindo...' : 'Sair da conta'}
          onPress={handleLogout}
          variant="danger"
          loading={loading}
          fullWidth
          size="lg"
        />
        <Text style={styles.logoutHint}>
          Seus ingressos ficam salvos localmente no dispositivo.
        </Text>
      </View>
    </ScrollView>
  );
}

// ─── Componente auxiliar ───────────────────────────────────────────────────────

function InfoRow({
  label,
  value,
  mono = false,
  valueColor,
}: {
  label: string;
  value: string;
  mono?: boolean;
  valueColor?: string;
}) {
  return (
    <View style={styles.infoItem}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text
        style={[
          styles.infoValue,
          mono && styles.infoValueMono,
          valueColor ? { color: valueColor } : null,
        ]}
        numberOfLines={1}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },
  content: { padding: Theme.spacing.lg, gap: Theme.spacing.lg, paddingBottom: Theme.spacing.xxl },

  avatarArea: { alignItems: 'center', paddingTop: Theme.spacing.xl, gap: Theme.spacing.sm },
  avatar: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  nome: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.bold,
    fontFamily: 'Inter_700Bold',
  },
  roleBadge: { borderRadius: Theme.radius.full, paddingHorizontal: Theme.spacing.md, paddingVertical: 4 },
  roleBadgeCliente: { backgroundColor: 'rgba(245,158,11,0.15)' },
  roleBadgeFuncionario: { backgroundColor: 'rgba(139,92,246,0.15)' },
  roleText: { fontSize: Theme.fontSize.sm, fontWeight: Theme.fontWeight.semibold, fontFamily: 'Inter_600SemiBold' },
  roleTextCliente: { color: Colors.gold },
  roleTextFuncionario: { color: Colors.violetLight },

  card: {
    backgroundColor: Colors.card,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Theme.spacing.md,
    gap: Theme.spacing.md,
  },
  cardTitle: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.semibold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    fontFamily: 'Inter_600SemiBold',
  },
  infoItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  infoLabel: { color: Colors.textSecondary, fontSize: Theme.fontSize.sm, fontFamily: 'Inter_400Regular' },
  infoValue: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.medium,
    fontFamily: 'Inter_500Medium',
    maxWidth: '60%',
    textAlign: 'right',
  },
  infoValueMono: { fontFamily: 'Inter_400Regular', fontSize: Theme.fontSize.xs },
  separator: { height: 1, backgroundColor: Colors.border },

  // ─── Diagnóstico JWT
  diagCard: {
    backgroundColor: Colors.card,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: 'rgba(99,102,241,0.25)',
    padding: Theme.spacing.md,
    gap: Theme.spacing.sm,
  },
  diagHeader: { flexDirection: 'row', alignItems: 'center', gap: Theme.spacing.sm },
  diagTitleRow: { flexDirection: 'row', alignItems: 'center', gap: Theme.spacing.xs, flex: 1 },
  diagTitle: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.semibold,
    fontFamily: 'Inter_600SemiBold',
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontSize: Theme.fontSize.xs, fontFamily: 'Inter_600SemiBold' },
  diagSeparator: { height: 1, backgroundColor: Colors.border, marginVertical: 2 },
  showTokenBtn: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_500Medium',
    textDecorationLine: 'underline',
  },
  tokenRaw: {
    color: Colors.textMuted,
    fontSize: 10,
    fontFamily: 'Inter_400Regular',
    backgroundColor: Colors.modal,
    borderRadius: Theme.radius.sm,
    padding: Theme.spacing.sm,
  },
  diagHint: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.xs,
    lineHeight: 16,
    fontFamily: 'Inter_400Regular',
  },

  logoutArea: { gap: Theme.spacing.sm },
  logoutHint: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.xs,
    textAlign: 'center',
    fontFamily: 'Inter_400Regular',
  },
  notAuthText: {
    color: Colors.textSecondary,
    textAlign: 'center',
    padding: Theme.spacing.lg,
    fontFamily: 'Inter_400Regular',
  },
});

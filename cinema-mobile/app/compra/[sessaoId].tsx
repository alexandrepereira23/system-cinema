// app/compra/[sessaoId].tsx
// Fluxo de 4 etapas: Assento → Tipo → Lanches → Pagamento
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Button from '../../src/components/Button';
import Loading from '../../src/components/Loading';
import SeatMap from '../../src/components/SeatMap';
import Stepper from '../../src/components/Stepper';
import { Colors } from '../../src/constants/colors';
import { Theme } from '../../src/constants/theme';
import { useToast } from '../../src/contexts/ToastContext';
import { upsertPedido } from '../../src/db/database';
import { ingressosService } from '../../src/services/ingressos.service';
import { lanchesService } from '../../src/services/lanches.service';
import { pedidosService } from '../../src/services/pedidos.service';
import { sessoesService } from '../../src/services/sessoes.service';
import {
  AssentosResponse,
  Lanche,
  Sessao,
  TipoIngresso,
} from '../../src/types/api.types';
import {
  formatCurrency,
  formatDateTime,
} from '../../src/utils/format';
import {
  validateCardExpiry,
  validateCardNumber,
  validateCVV,
  validateRequired,
} from '../../src/utils/validators';

type Etapa = 'assento' | 'tipo' | 'lanches' | 'pagamento';

const ETAPAS: Etapa[] = ['assento', 'tipo', 'lanches', 'pagamento'];
const ETAPA_LABELS: Record<Etapa, string> = {
  assento: 'Assento',
  tipo: 'Tipo',
  lanches: 'Lanches',
  pagamento: 'Pagamento',
};

type MetodoPagamento = 'cartao' | 'pix';

export default function CompraScreen() {
  const { sessaoId } = useLocalSearchParams<{ sessaoId: string }>();
  const { showError, showSuccess } = useToast();

  // ─── Dados da sessão ─────────────────────────────────────────────────────
  const [sessao, setSessao] = useState<Sessao | null>(null);
  const [assentos, setAssentos] = useState<AssentosResponse | null>(null);
  const [lanches, setLanches] = useState<Lanche[]>([]);
  const [loadingInit, setLoadingInit] = useState(true);

  // ─── Etapa atual ──────────────────────────────────────────────────────────
  const [etapa, setEtapa] = useState<Etapa>('assento');

  // ─── Seleções ────────────────────────────────────────────────────────────
  const [poltrona, setPoltrona] = useState<number | null>(null);
  const [tipo, setTipo] = useState<TipoIngresso>('Inteira');
  const [lanchesQtd, setLanchesQtd] = useState<Record<number, number>>({});

  // ─── Pagamento ───────────────────────────────────────────────────────────
  const [metodo, setMetodo] = useState<MetodoPagamento>('cartao');
  const [numCartao, setNumCartao] = useState('');
  const [nomeCartao, setNomeCartao] = useState('');
  const [validade, setValidade] = useState('');
  const [cvv, setCvv] = useState('');
  const [payErrors, setPayErrors] = useState<Record<string, string>>({});
  const [comprando, setComprando] = useState(false);

  // ─── Carregamento inicial ─────────────────────────────────────────────────
  useEffect(() => {
    if (!sessaoId) return;
    const id = Number(sessaoId);

    Promise.all([
      sessoesService.findOne(id),
      sessoesService.findAssentos(id),
      lanchesService.findAll(),
    ])
      .then(([s, a, l]) => {
        setSessao(s);
        setAssentos(a);
        setLanches(l);
      })
      .catch((err) => showError(err.message ?? 'Erro ao carregar sessão.'))
      .finally(() => setLoadingInit(false));
  }, [sessaoId]);

  // ─── Cálculo do total ────────────────────────────────────────────────────
  const valorInteira = sessao?.valorIngresso ?? 0;
  const valorMeia = Math.round((valorInteira / 2) * 100) / 100;
  const valorIngresso = tipo === 'Meia' ? valorMeia : valorInteira;

  const totalLanches = lanches.reduce(
    (acc, l) => acc + (lanchesQtd[l.id] ?? 0) * l.valorUnitario,
    0
  );
  const totalGeral = valorIngresso + totalLanches;

  // ─── Stepper de lanche ───────────────────────────────────────────────────
  function setLancheQtd(id: number, delta: number) {
    setLanchesQtd((prev) => {
      const atual = prev[id] ?? 0;
      const novo = Math.max(0, atual + delta);
      if (novo === 0) {
        const { [id]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: novo };
    });
  }

  // ─── Navegação de etapas ─────────────────────────────────────────────────
  function avancar() {
    if (etapa === 'assento') {
      if (!poltrona) { showError('Selecione um assento.'); return; }
      setEtapa('tipo');
    } else if (etapa === 'tipo') {
      setEtapa('lanches');
    } else if (etapa === 'lanches') {
      setEtapa('pagamento');
    }
  }

  function voltar() {
    const idx = ETAPAS.indexOf(etapa);
    if (idx === 0) { router.back(); return; }
    setEtapa(ETAPAS[idx - 1]);
  }

  // ─── Validação de pagamento ──────────────────────────────────────────────
  function validatePayment(): boolean {
    if (metodo === 'pix') return true;
    const errs: Record<string, string> = {};
    const cn = validateCardNumber(numCartao);
    if (cn) errs.numCartao = cn;
    const nn = validateRequired(nomeCartao, 'Nome no cartão');
    if (nn) errs.nomeCartao = nn;
    const ve = validateCardExpiry(validade);
    if (ve) errs.validade = ve;
    const cv = validateCVV(cvv);
    if (cv) errs.cvv = cv;
    setPayErrors(errs);
    return Object.keys(errs).length === 0;
  }

  // ─── Finalizar compra ────────────────────────────────────────────────────
  async function handleComprar() {
    if (!validatePayment()) return;
    if (!poltrona || !sessao) return;
    setComprando(true);
    try {
      // 1. Cria o ingresso
      const ingressos = await ingressosService.create({
        sessaoId: sessao.id,
        tipo,
        valorInteira,
        valorMeia,
        poltrona,
      });

      if (!ingressos || ingressos.length === 0) {
        throw new Error('Não foi possível criar o ingresso.');
      }

      // 2. Monta itens de lanche
      const lanchesPayload = Object.entries(lanchesQtd)
        .filter(([, q]) => q > 0)
        .map(([id, quantidade]) => ({ lancheId: Number(id), quantidade }));

      // 3. Cria o pedido
      const pedidoCriado = await pedidosService.create({
        ingressoIds: ingressos.map((i) => i.id),
        lanches: lanchesPayload.length > 0 ? lanchesPayload : undefined,
      });

      // 4. Busca o pedido completo (GET inclui ingressos e lanches expandidos)
      //    O POST retorna apenas os IDs das junctions, sem dados aninhados
      const pedido = (await pedidosService.findOne(pedidoCriado.id)) ?? pedidoCriado;

      // 5. Salva localmente com dados completos
      await upsertPedido(pedido);

      showSuccess('Compra realizada com sucesso!');
      router.replace({
        pathname: '/compra/comprovante/[pedidoId]',
        params: { pedidoId: pedido.id.toString() },
      });
    } catch (err: any) {
      showError(err.message ?? 'Erro ao finalizar compra.');
    } finally {
      setComprando(false);
    }
  }

  // ─── Formatação do número do cartão ─────────────────────────────────────
  function formatCardNumber(text: string): string {
    return text
      .replace(/\D/g, '')
      .slice(0, 16)
      .replace(/(.{4})/g, '$1 ')
      .trim();
  }

  function formatExpiry(text: string): string {
    const cleaned = text.replace(/\D/g, '').slice(0, 4);
    if (cleaned.length >= 3) {
      return cleaned.slice(0, 2) + '/' + cleaned.slice(2);
    }
    return cleaned;
  }

  if (loadingInit) return <Loading fullScreen />;
  if (!sessao) {
    return (
      <View style={styles.screen}>
        <Text style={styles.errorText}>Sessão não encontrada.</Text>
      </View>
    );
  }

  const etapaIdx = ETAPAS.indexOf(etapa);

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Stepper visual */}
      <View style={styles.stepperBar}>
        {ETAPAS.map((e, i) => (
          <React.Fragment key={e}>
            <View style={styles.stepItem}>
              <View
                style={[
                  styles.stepDot,
                  i <= etapaIdx ? styles.stepDotActive : styles.stepDotInactive,
                ]}
              >
                <Text style={[styles.stepNum, i <= etapaIdx && styles.stepNumActive]}>
                  {i + 1}
                </Text>
              </View>
              <Text style={[styles.stepLabel, i === etapaIdx && styles.stepLabelActive]}>
                {ETAPA_LABELS[e]}
              </Text>
            </View>
            {i < ETAPAS.length - 1 && (
              <View style={[styles.stepLine, i < etapaIdx && styles.stepLineActive]} />
            )}
          </React.Fragment>
        ))}
      </View>

      {/* Info da sessão */}
      <View style={styles.sessaoInfo}>
        <Text style={styles.sessaoTitulo} numberOfLines={1}>
          {sessao.filme?.titulo ?? 'Sessão'}
        </Text>
        <Text style={styles.sessaoSub}>
          {formatDateTime(sessao.horarioExibicao)} · Sala {sessao.sala?.numero}
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* ─── Etapa 1: Assento ─── */}
        {etapa === 'assento' && assentos && (
          <View style={styles.etapaContainer}>
            <Text style={styles.etapaTitulo}>Escolha seu assento</Text>
            <Text style={styles.etapaSub}>
              {assentos.poltronas.length} poltronas · {assentos.ocupadas.length} ocupadas
            </Text>
            <SeatMap
              poltronas={assentos.poltronas}
              ocupadas={assentos.ocupadas}
              selecionada={poltrona}
              onSelect={setPoltrona}
            />
            {poltrona && (
              <View style={styles.selecaoBox}>
                <Text style={styles.selecaoText}>Assento {poltrona} selecionado</Text>
              </View>
            )}
          </View>
        )}

        {/* ─── Etapa 2: Tipo ─── */}
        {etapa === 'tipo' && (
          <View style={styles.etapaContainer}>
            <Text style={styles.etapaTitulo}>Tipo de ingresso</Text>

            <Pressable
              style={[styles.tipoCard, tipo === 'Inteira' && styles.tipoCardActive]}
              onPress={() => setTipo('Inteira')}
            >
              <View style={styles.tipoHeader}>
                <Ionicons name="ticket-outline" size={20} color={tipo === 'Inteira' ? Colors.primaryLight : Colors.textSecondary} />
                <Text style={[styles.tipoLabel, tipo === 'Inteira' && styles.tipoLabelActive]}>
                  Inteira
                </Text>
                {tipo === 'Inteira' && <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />}
              </View>
              <Text style={styles.tipoPreco}>{formatCurrency(valorInteira)}</Text>
              <Text style={styles.tipoDesc}>Valor integral do ingresso</Text>
            </Pressable>

            <Pressable
              style={[styles.tipoCard, styles.tipoCardMeia, tipo === 'Meia' && styles.tipoCardMeiaActive]}
              onPress={() => setTipo('Meia')}
            >
              <View style={styles.tipoHeader}>
                <Ionicons name="ticket-outline" size={20} color={tipo === 'Meia' ? Colors.goldLight : Colors.textSecondary} />
                <Text style={[styles.tipoLabel, styles.tipoLabelMeia, tipo === 'Meia' && styles.tipoLabelMeiaActive]}>
                  Meia-entrada
                </Text>
                {tipo === 'Meia' && <Ionicons name="checkmark-circle" size={20} color={Colors.gold} />}
              </View>
              <Text style={[styles.tipoPreco, { color: Colors.goldLight }]}>
                {formatCurrency(valorMeia)}
              </Text>
              <Text style={styles.tipoDesc}>50% de desconto (documentação obrigatória)</Text>
            </Pressable>

            <View style={styles.resumoBox}>
              <Text style={styles.resumoLabel}>Assento {poltrona} · {tipo}</Text>
              <Text style={styles.resumoTotal}>{formatCurrency(valorIngresso)}</Text>
            </View>
          </View>
        )}

        {/* ─── Etapa 3: Lanches ─── */}
        {etapa === 'lanches' && (
          <View style={styles.etapaContainer}>
            <Text style={styles.etapaTitulo}>Lanches & Combos</Text>
            <Text style={styles.etapaSub}>Opcional — adicione itens ao seu pedido</Text>

            {lanches.length === 0 ? (
              <Text style={styles.emptyText}>Nenhum lanche disponível.</Text>
            ) : (
              ['Lanche', 'Combo'].map((categoria) => {
                const items = lanches.filter((l) => l.tipo === categoria);
                if (items.length === 0) return null;
                return (
                  <View key={categoria} style={styles.lancheCategoria}>
                    <Text style={styles.lancheCategoriaLabel}>
                      {categoria === 'Lanche' ? 'Lanches' : 'Combos'}
                    </Text>
                    {items.map((l) => (
                      <View key={l.id} style={styles.lancheItem}>
                        <View style={styles.lancheInfo}>
                          <Text style={styles.lancheNome}>{l.nome}</Text>
                          <Text style={styles.lancheDesc} numberOfLines={1}>{l.descricao}</Text>
                          <Text style={styles.lanchePreco}>{formatCurrency(l.valorUnitario)}</Text>
                        </View>
                        <Stepper
                          value={lanchesQtd[l.id] ?? 0}
                          onIncrement={() => setLancheQtd(l.id, 1)}
                          onDecrement={() => setLancheQtd(l.id, -1)}
                          min={0}
                          max={10}
                        />
                      </View>
                    ))}
                  </View>
                );
              })
            )}

            {/* Total ao vivo */}
            <View style={styles.totalVivo}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Ingresso ({tipo})</Text>
                <Text style={styles.totalVal}>{formatCurrency(valorIngresso)}</Text>
              </View>
              {Object.entries(lanchesQtd).map(([id, qty]) => {
                const l = lanches.find((x) => x.id === Number(id));
                if (!l || qty === 0) return null;
                return (
                  <View key={id} style={styles.totalRow}>
                    <Text style={styles.totalLabel}>{l.nome} × {qty}</Text>
                    <Text style={styles.totalVal}>{formatCurrency(l.valorUnitario * qty)}</Text>
                  </View>
                );
              })}
              <View style={[styles.totalRow, styles.totalRowFinal]}>
                <Text style={styles.totalFinalLabel}>Total</Text>
                <Text style={styles.totalFinal}>{formatCurrency(totalGeral)}</Text>
              </View>
            </View>
          </View>
        )}

        {/* ─── Etapa 4: Pagamento ─── */}
        {etapa === 'pagamento' && (
          <View style={styles.etapaContainer}>
            <Text style={styles.etapaTitulo}>Pagamento</Text>

            {/* Seleção de método */}
            <View style={styles.metodosRow}>
              <Pressable
                style={[styles.metodoBtn, metodo === 'cartao' && styles.metodoBtnActive]}
                onPress={() => setMetodo('cartao')}
              >
                <Text style={[styles.metodoBtnText, metodo === 'cartao' && styles.metodoBtnTextActive]}>
                   Cartão
                </Text>
              </Pressable>
              <Pressable
                style={[styles.metodoBtn, metodo === 'pix' && styles.metodoBtnActive]}
                onPress={() => setMetodo('pix')}
              >
                <Text style={[styles.metodoBtnText, metodo === 'pix' && styles.metodoBtnTextActive]}>
                   PIX
                </Text>
              </Pressable>
            </View>

            {metodo === 'cartao' && (
              <View style={styles.form}>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Número do cartão</Text>
                  <TextInput
                    style={[styles.input, payErrors.numCartao && styles.inputError]}
                    value={numCartao}
                    onChangeText={(t) => setNumCartao(formatCardNumber(t))}
                    placeholder="0000 0000 0000 0000"
                    placeholderTextColor={Colors.textMuted}
                    keyboardType="numeric"
                    maxLength={19}
                  />
                  {payErrors.numCartao && <Text style={styles.fieldError}>{payErrors.numCartao}</Text>}
                </View>
                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>Nome no cartão</Text>
                  <TextInput
                    style={[styles.input, payErrors.nomeCartao && styles.inputError]}
                    value={nomeCartao}
                    onChangeText={setNomeCartao}
                    placeholder="Como aparece no cartão"
                    placeholderTextColor={Colors.textMuted}
                    autoCapitalize="characters"
                  />
                  {payErrors.nomeCartao && <Text style={styles.fieldError}>{payErrors.nomeCartao}</Text>}
                </View>
                <View style={styles.rowFields}>
                  <View style={[styles.fieldGroup, { flex: 1 }]}>
                    <Text style={styles.fieldLabel}>Validade</Text>
                    <TextInput
                      style={[styles.input, payErrors.validade && styles.inputError]}
                      value={validade}
                      onChangeText={(t) => setValidade(formatExpiry(t))}
                      placeholder="MM/AA"
                      placeholderTextColor={Colors.textMuted}
                      keyboardType="numeric"
                      maxLength={5}
                    />
                    {payErrors.validade && <Text style={styles.fieldError}>{payErrors.validade}</Text>}
                  </View>
                  <View style={[styles.fieldGroup, { flex: 1 }]}>
                    <Text style={styles.fieldLabel}>CVV</Text>
                    <TextInput
                      style={[styles.input, payErrors.cvv && styles.inputError]}
                      value={cvv}
                      onChangeText={setCvv}
                      placeholder="123"
                      placeholderTextColor={Colors.textMuted}
                      keyboardType="numeric"
                      maxLength={4}
                      secureTextEntry
                    />
                    {payErrors.cvv && <Text style={styles.fieldError}>{payErrors.cvv}</Text>}
                  </View>
                </View>
              </View>
            )}

            {metodo === 'pix' && (
              <View style={styles.pixContainer}>
                <View style={styles.pixQR}>
                  <Text style={styles.pixQRText}>QR</Text>
                </View>
                <Text style={styles.pixChave}>Chave PIX: cinema@app.com</Text>
                <Text style={styles.pixHint}>
                  Simulação acadêmica. Em produção, um QR Code real seria exibido.
                </Text>
              </View>
            )}

            {/* Resumo final */}
            <View style={styles.totalVivo}>
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>Assento {poltrona} ({tipo})</Text>
                <Text style={styles.totalVal}>{formatCurrency(valorIngresso)}</Text>
              </View>
              {Object.entries(lanchesQtd).map(([id, qty]) => {
                const l = lanches.find((x) => x.id === Number(id));
                if (!l || qty === 0) return null;
                return (
                  <View key={id} style={styles.totalRow}>
                    <Text style={styles.totalLabel}>{l.nome} × {qty}</Text>
                    <Text style={styles.totalVal}>{formatCurrency(l.valorUnitario * qty)}</Text>
                  </View>
                );
              })}
              <View style={[styles.totalRow, styles.totalRowFinal]}>
                <Text style={styles.totalFinalLabel}>Total a pagar</Text>
                <Text style={styles.totalFinal}>{formatCurrency(totalGeral)}</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Rodapé com botões */}
      <View style={styles.footer}>
        <Button
          title="Voltar"
          onPress={voltar}
          variant="secondary"
          size="md"
          style={styles.footerBtnVoltar}
        />
        {etapa !== 'pagamento' ? (
          <Button
            title="Continuar"
            onPress={avancar}
            variant="primary"
            size="md"
            style={styles.footerBtnAvancar}
          />
        ) : (
          <Button
            title={comprando ? 'Processando...' : 'Finalizar Compra'}
            onPress={handleComprar}
            loading={comprando}
            variant="primary"
            size="md"
            style={styles.footerBtnAvancar}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.bg },

  // Stepper visual
  stepperBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.md,
    backgroundColor: Colors.card,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  stepItem: { alignItems: 'center', gap: 2 },
  stepDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDotActive: { backgroundColor: Colors.primary },
  stepDotInactive: { backgroundColor: Colors.inputBg, borderWidth: 1, borderColor: Colors.border },
  stepNum: {
    fontSize: Theme.fontSize.xs,
    color: Colors.textMuted,
    fontFamily: 'Inter_600SemiBold',
  },
  stepNumActive: { color: Colors.white },
  stepLabel: {
    fontSize: 9,
    color: Colors.textMuted,
    fontFamily: 'Inter_400Regular',
  },
  stepLabelActive: { color: Colors.primaryLight, fontFamily: 'Inter_600SemiBold' },
  stepLine: { flex: 1, height: 2, backgroundColor: Colors.border, marginBottom: 12 },
  stepLineActive: { backgroundColor: Colors.primary },

  // Info sessão
  sessaoInfo: {
    paddingHorizontal: Theme.spacing.lg,
    paddingVertical: Theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sessaoTitulo: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.base,
    fontWeight: Theme.fontWeight.bold,
    fontFamily: 'Inter_700Bold',
  },
  sessaoSub: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_400Regular',
  },

  content: { padding: Theme.spacing.lg, paddingBottom: Theme.spacing.xxl },
  etapaContainer: { gap: Theme.spacing.md },
  etapaTitulo: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.bold,
    fontFamily: 'Inter_700Bold',
  },
  etapaSub: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },

  // Seleção de assento
  selecaoBox: {
    backgroundColor: 'rgba(99,102,241,0.1)',
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: 'rgba(99,102,241,0.2)',
    alignItems: 'center',
  },
  selecaoText: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.base,
    fontWeight: Theme.fontWeight.semibold,
    fontFamily: 'Inter_600SemiBold',
  },

  checkmark: {}, // removido (agora usa Ionicons)
  tipoIcon: {}, // removido (agora usa Ionicons)
  // Tipo ingresso
  tipoCard: {
    backgroundColor: Colors.card,
    borderRadius: Theme.radius.md,
    borderWidth: 2,
    borderColor: Colors.border,
    padding: Theme.spacing.md,
    gap: Theme.spacing.xs,
  },
  tipoCardActive: { borderColor: Colors.primary, backgroundColor: 'rgba(99,102,241,0.08)' },
  tipoCardMeia: {},
  tipoCardMeiaActive: { borderColor: Colors.gold, backgroundColor: 'rgba(245,158,11,0.08)' },
  tipoHeader: { flexDirection: 'row', alignItems: 'center', gap: Theme.spacing.sm },
  tipoLabel: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.semibold,
    fontFamily: 'Inter_600SemiBold',
    flex: 1,
  },
  tipoLabelActive: { color: Colors.primaryLight },
  tipoLabelMeia: {},
  tipoLabelMeiaActive: { color: Colors.goldLight },
  tipoPreco: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.xl,
    fontWeight: Theme.fontWeight.extrabold,
    fontFamily: 'Inter_800ExtraBold',
  },
  tipoDesc: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_400Regular',
  },

  // Resumo
  resumoBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.modal,
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  resumoLabel: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },
  resumoTotal: {
    color: Colors.primaryLight,
    fontSize: Theme.fontSize.md,
    fontWeight: Theme.fontWeight.bold,
    fontFamily: 'Inter_700Bold',
  },

  // Lanches
  lancheCategoria: { gap: Theme.spacing.sm },
  lancheCategoriaLabel: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.base,
    fontWeight: Theme.fontWeight.semibold,
    fontFamily: 'Inter_600SemiBold',
  },
  lancheItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Theme.spacing.sm,
  },
  lancheInfo: { flex: 1, gap: 2 },
  lancheNome: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.medium,
    fontFamily: 'Inter_500Medium',
  },
  lancheDesc: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_400Regular',
  },
  lanchePreco: {
    color: Colors.goldLight,
    fontSize: Theme.fontSize.sm,
    fontWeight: Theme.fontWeight.bold,
    fontFamily: 'Inter_700Bold',
  },

  // Total ao vivo
  totalVivo: {
    backgroundColor: Colors.modal,
    borderRadius: Theme.radius.md,
    padding: Theme.spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Theme.spacing.xs,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },
  totalVal: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_500Medium',
  },
  totalRowFinal: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    paddingTop: Theme.spacing.sm,
    marginTop: Theme.spacing.xs,
  },
  totalFinalLabel: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.base,
    fontWeight: Theme.fontWeight.bold,
    fontFamily: 'Inter_700Bold',
  },
  totalFinal: {
    color: Colors.goldLight,
    fontSize: Theme.fontSize.lg,
    fontWeight: Theme.fontWeight.extrabold,
    fontFamily: 'Inter_800ExtraBold',
  },

  // Pagamento
  metodosRow: { flexDirection: 'row', gap: Theme.spacing.sm },
  metodoBtn: {
    flex: 1,
    paddingVertical: Theme.spacing.sm,
    borderRadius: Theme.radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.card,
  },
  metodoBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(99,102,241,0.1)',
  },
  metodoBtnText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_500Medium',
  },
  metodoBtnTextActive: { color: Colors.primaryLight },
  form: { gap: Theme.spacing.md },
  fieldGroup: { gap: Theme.spacing.xs },
  fieldLabel: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_500Medium',
  },
  input: {
    backgroundColor: Colors.inputBg,
    borderWidth: 1,
    borderColor: Colors.inputBorder,
    borderRadius: Theme.radius.sm,
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.base,
    paddingHorizontal: Theme.spacing.md,
    paddingVertical: Theme.spacing.sm + 2,
    fontFamily: 'Inter_400Regular',
  },
  inputError: { borderColor: Colors.error },
  fieldError: {
    color: Colors.errorLight,
    fontSize: Theme.fontSize.xs,
    fontFamily: 'Inter_400Regular',
  },
  rowFields: { flexDirection: 'row', gap: Theme.spacing.sm },

  // PIX
  pixContainer: { alignItems: 'center', gap: Theme.spacing.md, padding: Theme.spacing.lg },
  pixQR: {
    width: 160,
    height: 160,
    backgroundColor: Colors.card,
    borderRadius: Theme.radius.md,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pixQRText: {
    color: Colors.primary,
    fontSize: 40,
    fontWeight: Theme.fontWeight.bold,
    fontFamily: 'Inter_700Bold',
  },
  pixChave: {
    color: Colors.textPrimary,
    fontSize: Theme.fontSize.base,
    fontFamily: 'Inter_500Medium',
  },
  pixHint: {
    color: Colors.textMuted,
    fontSize: Theme.fontSize.xs,
    textAlign: 'center',
    fontStyle: 'italic',
    fontFamily: 'Inter_400Regular',
  },

  // Rodapé
  footer: {
    flexDirection: 'row',
    padding: Theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.card,
    gap: Theme.spacing.sm,
  },
  footerBtnVoltar: { flex: 1 },
  footerBtnAvancar: { flex: 2 },

  errorText: {
    color: Colors.errorLight,
    textAlign: 'center',
    padding: Theme.spacing.lg,
    fontFamily: 'Inter_400Regular',
  },
  emptyText: {
    color: Colors.textSecondary,
    fontSize: Theme.fontSize.sm,
    fontFamily: 'Inter_400Regular',
  },
});

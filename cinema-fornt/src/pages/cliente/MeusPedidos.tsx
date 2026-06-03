import { useEffect, useMemo, useState } from 'react';
import { pedidosService } from '../../services/pedidosService';
import { ingressosService } from '../../services/ingressosService';
import { lanchesService } from '../../services/lanchesService';
import type { Pedido, CreatePedidoDto, LancheItemDto } from '../../types/pedido';
import type { Ingresso } from '../../types/ingresso';
import type { LancheCombo } from '../../types/lanche';
import Table from '../../components/Table';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import { useToast } from '../../components/Toast';
import axios from 'axios';

export default function MeusPedidos() {
  const { toast } = useToast();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [ingressos, setIngressos] = useState<Ingresso[]>([]);
  const [lanches, setLanches] = useState<LancheCombo[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedIngressos, setSelectedIngressos] = useState<number[]>([]);
  const [lanchesQtd, setLanchesQtd] = useState<Record<number, number>>({});

  const load = () => {
    setLoading(true);
    Promise.all([pedidosService.findAll(), ingressosService.findAll(), lanchesService.findAll()])
      .then(([p, i, l]) => { setPedidos(p); setIngressos(i); setLanches(l); })
      .catch(() => toast('Erro ao carregar dados.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setSelectedIngressos([]); setLanchesQtd({});
    setModal(true);
  };

  const toggleIngresso = (id: number) =>
    setSelectedIngressos((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);

  const setLancheQtd = (id: number, delta: number) =>
    setLanchesQtd((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      if (next === 0) {
        const { [id]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [id]: next };
    });

  const lancheItems: LancheItemDto[] = Object.entries(lanchesQtd)
    .filter(([, qty]) => qty > 0)
    .map(([id, quantidade]) => ({ lancheId: Number(id), quantidade }));

  const valorTotal = useMemo(() => {
    const ti = selectedIngressos.reduce((s, id) => s + (ingressos.find((i) => i.id === id)?.valorPago ?? 0), 0);
    const tl = Object.entries(lanchesQtd).reduce((s, [id, qty]) => {
      return s + (lanches.find((l) => l.id === Number(id))?.valorUnitario ?? 0) * qty;
    }, 0);
    return ti + tl;
  }, [selectedIngressos, lanchesQtd, ingressos, lanches]);

  const handleSave = async () => {
    if (selectedIngressos.length === 0) { toast('Selecione ao menos um ingresso.', 'error'); return; }
    setSaving(true);
    try {
      const dto: CreatePedidoDto = {
        ingressoIds: selectedIngressos,
        lanches: lancheItems.length > 0 ? lancheItems : undefined,
      };
      await pedidosService.create(dto);
      toast('Pedido realizado com sucesso! 🛒', 'success');
      setModal(false); load();
    } catch (err) {
      toast(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Erro ao criar pedido.' : 'Erro ao criar pedido.', 'error');
    } finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader
        title="Meus Pedidos"
        subtitle={`${pedidos.length} pedido${pedidos.length !== 1 ? 's' : ''} realizado${pedidos.length !== 1 ? 's' : ''}`}
        icon="🛒"
        action={{ label: 'Novo Pedido', onClick: openCreate }}
      />

      {loading ? <Loading /> : (
        <Table
          data={pedidos}
          keyExtractor={(p) => p.id}
          columns={[
            { header: 'ID', accessor: 'id', className: 'w-16 text-slate-500' },
            { header: 'Data/Hora', accessor: (p) => new Date(p.dataHora).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }), className: 'w-36' },
            { header: 'Filmes', accessor: (p) => p.ingressos?.map((pi) => pi.ingresso?.sessao?.filme?.titulo ?? `#${pi.ingressoId}`).join(', ') ?? '—' },
            { header: 'Lanches', accessor: (p) => p.lanches?.length ? p.lanches.map((pl) => `${pl.lanche?.nome ?? `#${pl.lancheId}`}${pl.quantidade > 1 ? ` ×${pl.quantidade}` : ''}`).join(', ') : <span className="text-slate-600">—</span> },
            {
              header: 'Total',
              accessor: (p) => (
                <span className="font-bold" style={{ color: '#34d399' }}>
                  R$ {p.valorTotal.toFixed(2)}
                </span>
              ),
              className: 'w-28',
            },
          ]}
          emptyMessage="Você ainda não fez nenhum pedido."
        />
      )}

      {modal && (
        <Modal
          title="Novo Pedido"
          onClose={() => setModal(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(false)} disabled={saving}>Cancelar</Button>
              <Button onClick={handleSave} loading={saving} disabled={selectedIngressos.length === 0}>
                Finalizar Pedido
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-5">
            {/* Ingressos */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Ingressos <span className="text-red-400">*</span>
              </p>
              <div
                className="max-h-44 overflow-y-auto rounded-xl"
                style={{ border: '1px solid rgba(255,255,255,0.07)' }}
              >
                {ingressos.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-slate-600">Nenhum ingresso disponível.</p>
                ) : (
                  ingressos.map((ing) => (
                    <label
                      key={ing.id}
                      className="flex cursor-pointer items-center gap-3 px-4 py-3 transition-colors hover:bg-white/5"
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                    >
                      <input
                        type="checkbox"
                        checked={selectedIngressos.includes(ing.id)}
                        onChange={() => toggleIngresso(ing.id)}
                        className="h-4 w-4 rounded accent-indigo-500"
                      />
                      <span className="flex-1 text-sm text-slate-300">
                        {ing.sessao?.filme?.titulo ?? `Sessão #${ing.sessaoId}`}
                        <span className="ml-2 text-xs text-slate-500">— {ing.tipo}</span>
                      </span>
                      <span className="text-sm font-semibold" style={{ color: '#818cf8' }}>
                        R$ {ing.valorPago.toFixed(2)}
                      </span>
                    </label>
                  ))
                )}
              </div>
            </div>

            {/* Lanches */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Lanches & Combos
              </p>
              <div
                className="max-h-36 overflow-y-auto rounded-xl"
                style={{ border: '1px solid rgba(255,255,255,0.07)' }}
              >
                {lanches.length === 0 ? (
                  <p className="px-4 py-6 text-center text-sm text-slate-600">Nenhum lanche disponível.</p>
                ) : (
                  lanches.map((l) => {
                    const qty = lanchesQtd[l.id] ?? 0;
                    return (
                      <div
                        key={l.id}
                        className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-white/5"
                        style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                      >
                        <span className="flex-1 text-sm text-slate-300">{l.tipo === 'Combo' ? '🎁' : '🍿'} {l.nome}</span>
                        <span className="text-sm font-semibold mr-2" style={{ color: '#818cf8' }}>
                          R$ {l.valorUnitario.toFixed(2)}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setLancheQtd(l.id, -1)}
                            disabled={qty === 0}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-sm font-bold transition-colors hover:bg-white/10 disabled:opacity-30"
                            style={{ border: '1px solid rgba(255,255,255,0.1)' }}
                          >
                            −
                          </button>
                          <span className="w-5 text-center text-sm font-bold text-slate-100">{qty}</span>
                          <button
                            type="button"
                            onClick={() => setLancheQtd(l.id, 1)}
                            className="flex h-7 w-7 items-center justify-center rounded-lg text-sm font-bold transition-colors hover:bg-white/10"
                            style={{ border: '1px solid rgba(255,255,255,0.1)' }}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Total em tempo real */}
            <div
              className="flex items-center justify-between rounded-xl px-5 py-4"
              style={{
                background: valorTotal > 0 ? 'rgba(52,211,153,0.08)' : 'rgba(255,255,255,0.04)',
                border: valorTotal > 0 ? '1px solid rgba(52,211,153,0.2)' : '1px solid rgba(255,255,255,0.07)',
              }}
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Total estimado</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {selectedIngressos.length} ingresso{selectedIngressos.length !== 1 ? 's' : ''}
                  {lancheItems.length > 0 && ` + ${lancheItems.reduce((s, l) => s + l.quantidade, 0)} lanche${lancheItems.reduce((s, l) => s + l.quantidade, 0) !== 1 ? 's' : ''}`}
                </p>
              </div>
              <span
                className="text-2xl font-bold"
                style={{ color: valorTotal > 0 ? '#34d399' : '#475569' }}
              >
                R$ {valorTotal.toFixed(2)}
              </span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

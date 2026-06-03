import { useEffect, useState } from 'react';
import { ingressosService } from '../../services/ingressosService';
import { sessoesService } from '../../services/sessoesService';
import type { Ingresso, CreateIngressoDto } from '../../types/ingresso';
import type { Sessao } from '../../types/sessao';
import Table from '../../components/Table';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import FormField from '../../components/FormField';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import { useToast } from '../../components/Toast';
import axios from 'axios';

export default function MeusIngressos() {
  const { toast } = useToast();
  const [ingressos, setIngressos] = useState<Ingresso[]>([]);
  const [sessoes, setSessoes] = useState<Sessao[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<CreateIngressoDto>({
    sessaoId: 0, tipo: 'Inteira', valorInteira: 0, valorMeia: 0, quantidade: 1,
  });

  const load = () => {
    setLoading(true);
    Promise.all([ingressosService.findAll(), sessoesService.findAll()])
      .then(([i, s]) => { setIngressos(i); setSessoes(s); })
      .catch(() => toast('Erro ao carregar dados.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const selectedSessao = sessoes.find((s) => s.id === form.sessaoId);

  const openCreate = () => {
    const first = sessoes[0];
    setForm({
      sessaoId: first?.id ?? 0,
      tipo: 'Inteira',
      valorInteira: first?.valorIngresso ?? 0,
      valorMeia: first ? Math.round((first.valorIngresso / 2) * 100) / 100 : 0,
      quantidade: 1,
    });
    setModal(true);
  };

  const handleSessaoChange = (id: number) => {
    const s = sessoes.find((s) => s.id === id);
    setForm((prev) => ({
      ...prev,
      sessaoId: id,
      valorInteira: s?.valorIngresso ?? 0,
      valorMeia: s ? Math.round((s.valorIngresso / 2) * 100) / 100 : 0,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await ingressosService.create(form);
      const qty = form.quantidade ?? 1;
      toast(`${qty} ingresso${qty !== 1 ? 's' : ''} comprado${qty !== 1 ? 's' : ''} com sucesso! 🎟️`, 'success');
      setModal(false);
      load();
    } catch (err) {
      toast(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Erro ao comprar.' : 'Erro ao comprar.', 'error');
    } finally { setSaving(false); }
  };

  const valorUnitario = form.tipo === 'Inteira' ? form.valorInteira : form.valorMeia;
  const valorAPagar = valorUnitario * (form.quantidade ?? 1);

  return (
    <div>
      <PageHeader
        title="Meus Ingressos"
        subtitle={`${ingressos.length} ingresso${ingressos.length !== 1 ? 's' : ''} comprado${ingressos.length !== 1 ? 's' : ''}`}
        icon="🎟️"
        action={{ label: 'Comprar Ingresso', onClick: openCreate }}
      />

      {loading ? <Loading /> : (
        <Table
          data={ingressos}
          keyExtractor={(i) => i.id}
          columns={[
            { header: 'ID', accessor: 'id', className: 'w-16 text-slate-500' },
            { header: 'Filme', accessor: (i) => i.sessao?.filme?.titulo ?? `Sessão #${i.sessaoId}` },
            {
              header: 'Horário',
              accessor: (i) =>
                i.sessao
                  ? new Date(i.sessao.horarioExibicao).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
                  : '—',
              className: 'w-36',
            },
            {
              header: 'Tipo',
              accessor: (i) => (
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  style={
                    i.tipo === 'Meia'
                      ? { background: 'rgba(245,158,11,0.15)', color: '#fbbf24' }
                      : { background: 'rgba(99,102,241,0.15)', color: '#818cf8' }
                  }
                >
                  {i.tipo}
                </span>
              ),
              className: 'w-24',
            },
            {
              header: 'Valor Pago',
              accessor: (i) => (
                <span className="font-bold" style={{ color: '#34d399' }}>
                  R$ {i.valorPago.toFixed(2)}
                </span>
              ),
              className: 'w-28',
            },
          ]}
          emptyMessage="Você ainda não comprou nenhum ingresso."
        />
      )}

      {modal && (
        <Modal
          title="Comprar Ingresso"
          onClose={() => setModal(false)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(false)} disabled={saving}>Cancelar</Button>
              <Button onClick={handleSave} loading={saving}>Confirmar Compra</Button>
            </>
          }
        >
          <div className="flex flex-col gap-5">
            <FormField
              as="select"
              label="Sessão"
              value={String(form.sessaoId)}
              onChange={(e) => handleSessaoChange(Number(e.target.value))}
              required
            >
              <option value="">Selecione uma sessão...</option>
              {sessoes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.filme?.titulo ?? `Sessão #${s.id}`} — {new Date(s.horarioExibicao).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                </option>
              ))}
            </FormField>

            {selectedSessao && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, tipo: 'Inteira' }))}
                  className="flex flex-col items-start gap-1 rounded-xl p-4 text-left transition-all"
                  style={{
                    border: form.tipo === 'Inteira' ? '1px solid rgba(99,102,241,0.5)' : '1px solid rgba(255,255,255,0.07)',
                    background: form.tipo === 'Inteira' ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.03)',
                  }}
                >
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Inteira</span>
                  <span className="text-xl font-bold text-slate-100">R$ {form.valorInteira.toFixed(2)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, tipo: 'Meia' }))}
                  className="flex flex-col items-start gap-1 rounded-xl p-4 text-left transition-all"
                  style={{
                    border: form.tipo === 'Meia' ? '1px solid rgba(245,158,11,0.5)' : '1px solid rgba(255,255,255,0.07)',
                    background: form.tipo === 'Meia' ? 'rgba(245,158,11,0.12)' : 'rgba(255,255,255,0.03)',
                  }}
                >
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Meia</span>
                  <span className="text-xl font-bold text-slate-100">R$ {form.valorMeia.toFixed(2)}</span>
                </button>
              </div>
            )}

            {/* Quantidade */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Quantidade</p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, quantidade: Math.max(1, (p.quantidade ?? 1) - 1) }))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-lg font-bold transition-colors hover:bg-white/10"
                  style={{ border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  −
                </button>
                <span className="w-8 text-center text-xl font-bold text-slate-100">{form.quantidade ?? 1}</span>
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, quantidade: (p.quantidade ?? 1) + 1 }))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-lg font-bold transition-colors hover:bg-white/10"
                  style={{ border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  +
                </button>
              </div>
            </div>

            <div
              className="flex items-center justify-between rounded-xl px-5 py-4"
              style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)' }}
            >
              <div>
                <span className="text-sm font-medium text-indigo-300">Total a pagar</span>
                {(form.quantidade ?? 1) > 1 && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    R$ {valorUnitario.toFixed(2)} × {form.quantidade}
                  </p>
                )}
              </div>
              <span className="text-2xl font-bold text-indigo-200">
                R$ {valorAPagar.toFixed(2)}
              </span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

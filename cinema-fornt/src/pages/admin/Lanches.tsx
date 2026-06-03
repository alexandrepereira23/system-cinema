import { useEffect, useState } from 'react';
import { lanchesService } from '../../services/lanchesService';
import type { LancheCombo, CreateLancheDto } from '../../types/lanche';
import Table from '../../components/Table';
import Button from '../../components/Button';
import Modal, { ConfirmModal } from '../../components/Modal';
import FormField from '../../components/FormField';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import { useToast } from '../../components/Toast';
import axios from 'axios';

type ModalState =
  | { type: 'create' }
  | { type: 'edit'; lanche: LancheCombo }
  | { type: 'delete'; lanche: LancheCombo }
  | null;

const emptyForm = (): CreateLancheDto => ({ nome: '', descricao: '', tipo: 'Lanche', valorUnitario: 0 });

export default function Lanches() {
  const { toast } = useToast();
  const [lanches, setLanches] = useState<LancheCombo[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalState>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<CreateLancheDto>(emptyForm());

  const load = () => {
    setLoading(true);
    lanchesService.findAll().then(setLanches)
      .catch(() => toast('Erro ao carregar lanches.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const set = <K extends keyof CreateLancheDto>(k: K, v: CreateLancheDto[K]) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const openCreate = () => { setForm(emptyForm()); setModal({ type: 'create' }); };
  const openEdit = (l: LancheCombo) => {
    setForm({ nome: l.nome, descricao: l.descricao, tipo: l.tipo, valorUnitario: l.valorUnitario });
    setModal({ type: 'edit', lanche: l });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal?.type === 'create') {
        await lanchesService.create(form);
        toast('Lanche criado!', 'success');
      } else if (modal?.type === 'edit') {
        await lanchesService.update(modal.lanche.id, form);
        toast('Lanche atualizado!', 'success');
      }
      setModal(null); load();
    } catch (err) {
      toast(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Erro ao salvar.' : 'Erro ao salvar.', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (modal?.type !== 'delete') return;
    setSaving(true);
    try {
      await lanchesService.remove(modal.lanche.id);
      toast('Lanche removido!', 'success');
      setModal(null); load();
    } catch (err) {
      toast(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Erro ao remover.' : 'Erro ao remover.', 'error');
    } finally { setSaving(false); }
  };

  return (
    <div>
      <PageHeader
        title="Lanches & Combos"
        subtitle={`${lanches.length} item${lanches.length !== 1 ? 's' : ''} no cardápio`}
        icon="🍿"
        action={{ label: 'Novo Lanche', onClick: openCreate }}
      />

      {loading ? <Loading /> : (
        <Table
          data={lanches}
          keyExtractor={(l) => l.id}
          columns={[
            { header: 'Nome', accessor: 'nome' },
            { header: 'Descrição', accessor: 'descricao' },
            {
              header: 'Tipo',
              className: 'w-24',
              accessor: (l) => (
                <span
                  className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                  style={
                    l.tipo === 'Combo'
                      ? { background: 'rgba(52,211,153,0.15)', color: '#34d399' }
                      : { background: 'rgba(99,102,241,0.15)', color: '#818cf8' }
                  }
                >
                  {l.tipo === 'Combo' ? '🎁 Combo' : '🍿 Lanche'}
                </span>
              ),
            },
            { header: 'Valor', accessor: (l) => `R$ ${l.valorUnitario.toFixed(2)}`, className: 'w-28' },
            {
              header: 'Ações',
              className: 'w-36',
              accessor: (l) => (
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(l)}>Editar</Button>
                  <Button size="sm" variant="danger" onClick={() => setModal({ type: 'delete', lanche: l })}>Excluir</Button>
                </div>
              ),
            },
          ]}
        />
      )}

      {(modal?.type === 'create' || modal?.type === 'edit') && (
        <Modal
          title={modal.type === 'create' ? 'Novo Lanche' : 'Editar Lanche'}
          onClose={() => setModal(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(null)} disabled={saving}>Cancelar</Button>
              <Button onClick={handleSave} loading={saving}>Salvar</Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            <FormField label="Nome" value={form.nome} onChange={(e) => set('nome', e.target.value)} required />
            <FormField as="textarea" label="Descrição" value={form.descricao} onChange={(e) => set('descricao', e.target.value)} required />
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Tipo</p>
              <div className="grid grid-cols-2 gap-3">
                {(['Lanche', 'Combo'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => set('tipo', t)}
                    className="flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold transition-all"
                    style={{
                      border: form.tipo === t ? '1px solid rgba(99,102,241,0.5)' : '1px solid rgba(255,255,255,0.07)',
                      background: form.tipo === t ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.03)',
                      color: form.tipo === t ? '#818cf8' : '#64748b',
                    }}
                  >
                    {t === 'Lanche' ? '🍿' : '🎁'} {t}
                  </button>
                ))}
              </div>
            </div>
            <FormField label="Valor Unitário (R$)" type="number" value={String(form.valorUnitario)} onChange={(e) => set('valorUnitario', Number(e.target.value))} min={0} step="0.01" required />
          </div>
        </Modal>
      )}

      {modal?.type === 'delete' && (
        <ConfirmModal
          title="Excluir Lanche"
          message={`Tem certeza que deseja excluir "${modal.lanche.nome}"?`}
          onConfirm={handleDelete}
          onClose={() => setModal(null)}
          loading={saving}
        />
      )}
    </div>
  );
}

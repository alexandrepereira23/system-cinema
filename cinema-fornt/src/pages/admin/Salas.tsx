import { useEffect, useState } from 'react';
import { salasService } from '../../services/salasService';
import type { Sala, CreateSalaDto } from '../../types/sala';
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
  | { type: 'edit'; sala: Sala }
  | { type: 'delete'; sala: Sala }
  | null;

const emptyForm = (): CreateSalaDto & { qtdPoltronas: number } => ({
  numero: 1,
  capacidade: 40,
  poltronas: [],
  qtdPoltronas: 40,
});

export default function Salas() {
  const { toast } = useToast();
  const [salas, setSalas] = useState<Sala[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalState>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm());

  const load = () => {
    setLoading(true);
    salasService
      .findAll()
      .then(setSalas)
      .catch(() => toast('Erro ao carregar salas.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  // Gera array [1, 2, ..., N] de poltronas
  const gerarPoltronas = (n: number): number[] =>
    Array.from({ length: n }, (_, i) => i + 1);

  const handleQtdChange = (qtd: number) => {
    setForm((prev) => ({
      ...prev,
      capacidade: qtd,
      qtdPoltronas: qtd,
      poltronas: gerarPoltronas(qtd),
    }));
  };

  const openCreate = () => {
    setForm(emptyForm());
    setModal({ type: 'create' });
  };

  const openEdit = (sala: Sala) => {
    const qtd = sala.poltronas.length > 0 ? sala.poltronas.length : sala.capacidade;
    setForm({
      numero: sala.numero,
      capacidade: sala.capacidade,
      poltronas: sala.poltronas,
      qtdPoltronas: qtd,
    });
    setModal({ type: 'edit', sala });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload: CreateSalaDto = {
        numero: form.numero,
        capacidade: form.capacidade,
        poltronas: form.poltronas && form.poltronas.length > 0 ? form.poltronas : undefined,
      };

      if (modal?.type === 'create') {
        await salasService.create(payload);
        toast('Sala criada!', 'success');
      } else if (modal?.type === 'edit') {
        await salasService.update(modal.sala.id, payload);
        toast('Sala atualizada!', 'success');
      }
      setModal(null);
      load();
    } catch (err) {
      toast(
        axios.isAxiosError(err)
          ? err.response?.data?.message ?? 'Erro ao salvar.'
          : 'Erro ao salvar.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (modal?.type !== 'delete') return;
    setSaving(true);
    try {
      await salasService.remove(modal.sala.id);
      toast('Sala removida!', 'success');
      setModal(null);
      load();
    } catch (err) {
      toast(
        axios.isAxiosError(err)
          ? err.response?.data?.message ?? 'Erro ao remover.'
          : 'Erro ao remover.',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Salas"
        subtitle={`${salas.length} sala${salas.length !== 1 ? 's' : ''} cadastrada${salas.length !== 1 ? 's' : ''}`}
        icon="🏛️"
        action={{ label: 'Nova Sala', onClick: openCreate }}
      />

      {loading ? (
        <Loading />
      ) : (
        <Table
          data={salas}
          keyExtractor={(s) => s.id}
          columns={[
            { header: 'Nº Sala', accessor: (s) => `Sala ${s.numero}`, className: 'w-28' },
            { header: 'Capacidade', accessor: (s) => `${s.capacidade} assentos`, className: 'w-40' },
            {
              header: 'Poltronas',
              className: 'w-48',
              accessor: (s) =>
                s.poltronas.length > 0 ? (
                  <span className="text-emerald-400 text-sm">
                    {s.poltronas.length} numeradas (1–{s.poltronas[s.poltronas.length - 1]})
                  </span>
                ) : (
                  <span className="text-amber-400 text-sm">Sem poltronas — app mobile não exibirá mapa</span>
                ),
            },
            {
              header: 'Ações',
              className: 'w-36',
              accessor: (s) => (
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(s)}>
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => setModal({ type: 'delete', sala: s })}
                  >
                    Excluir
                  </Button>
                </div>
              ),
            },
          ]}
        />
      )}

      {(modal?.type === 'create' || modal?.type === 'edit') && (
        <Modal
          title={modal.type === 'create' ? 'Nova Sala' : 'Editar Sala'}
          onClose={() => setModal(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(null)} disabled={saving}>
                Cancelar
              </Button>
              <Button onClick={handleSave} loading={saving}>
                Salvar
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            <FormField
              label="Número da Sala"
              type="number"
              value={String(form.numero)}
              onChange={(e) => setForm((p) => ({ ...p, numero: Number(e.target.value) }))}
              min={1}
              required
            />

            <div className="flex flex-col gap-1">
              <FormField
                label="Quantidade de poltronas"
                type="number"
                value={String(form.qtdPoltronas)}
                onChange={(e) => handleQtdChange(Math.max(1, Number(e.target.value)))}
                min={1}
                required
              />
              <p className="text-xs text-slate-400">
                As poltronas serão numeradas de <strong className="text-slate-300">1</strong> a{' '}
                <strong className="text-slate-300">{form.qtdPoltronas}</strong>.
                A capacidade da sala será definida automaticamente.
              </p>
              {form.poltronas && form.poltronas.length > 0 && (
                <p className="text-xs text-emerald-400">
                  Poltronas geradas: [{form.poltronas.slice(0, 5).join(', ')}
                  {form.poltronas.length > 5 ? ` ... ${form.poltronas[form.poltronas.length - 1]}` : ''}]
                </p>
              )}
            </div>
          </div>
        </Modal>
      )}

      {modal?.type === 'delete' && (
        <ConfirmModal
          title="Excluir Sala"
          message={`Tem certeza que deseja excluir a Sala ${modal.sala.numero}?`}
          onConfirm={handleDelete}
          onClose={() => setModal(null)}
          loading={saving}
        />
      )}
    </div>
  );
}

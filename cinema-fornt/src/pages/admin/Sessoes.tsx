import { useEffect, useState } from 'react';
import { sessoesService } from '../../services/sessoesService';
import { filmesService } from '../../services/filmesService';
import { salasService } from '../../services/salasService';
import type { Sessao, CreateSessaoDto } from '../../types/sessao';
import type { Filme } from '../../types/filme';
import type { Sala } from '../../types/sala';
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
  | { type: 'edit'; sessao: Sessao }
  | { type: 'delete'; sessao: Sessao }
  | null;

const emptyForm = (): CreateSessaoDto => ({ horarioExibicao: '', filmeId: 0, salaId: 0, valorIngresso: 0 });

export default function Sessoes() {
  const { toast } = useToast();
  const [sessoes, setSessoes] = useState<Sessao[]>([]);
  const [filmes, setFilmes] = useState<Filme[]>([]);
  const [salas, setSalas] = useState<Sala[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalState>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<CreateSessaoDto>(emptyForm());

  const load = () => {
    setLoading(true);
    Promise.all([sessoesService.findAll(), filmesService.findAll(), salasService.findAll()])
      .then(([s, f, sa]) => { setSessoes(s); setFilmes(f); setSalas(sa); })
      .catch(() => toast('Erro ao carregar dados.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const set = <K extends keyof CreateSessaoDto>(k: K, v: CreateSessaoDto[K]) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const openCreate = () => {
    setForm({ ...emptyForm(), filmeId: filmes[0]?.id ?? 0, salaId: salas[0]?.id ?? 0 });
    setModal({ type: 'create' });
  };

  const openEdit = (sessao: Sessao) => {
    setForm({ horarioExibicao: sessao.horarioExibicao, filmeId: sessao.filmeId, salaId: sessao.salaId, valorIngresso: sessao.valorIngresso });
    setModal({ type: 'edit', sessao });
  };

  const handleSave = async () => {
    if (!form.horarioExibicao) return toast('Informe o horário de exibição.', 'error');
    if (!form.filmeId) return toast('Selecione um filme.', 'error');
    if (!form.salaId) return toast('Selecione uma sala.', 'error');
    if (!form.valorIngresso || form.valorIngresso <= 0) return toast('Informe um valor de ingresso válido.', 'error');

    setSaving(true);
    try {
      const dto = { ...form, horarioExibicao: new Date(form.horarioExibicao).toISOString() };
      if (modal?.type === 'create') {
        await sessoesService.create(dto);
        toast('Sessão criada!', 'success');
      } else if (modal?.type === 'edit') {
        await sessoesService.update(modal.sessao.id, dto);
        toast('Sessão atualizada!', 'success');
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
      await sessoesService.remove(modal.sessao.id);
      toast('Sessão removida!', 'success');
      setModal(null); load();
    } catch (err) {
      toast(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Erro ao remover.' : 'Erro ao remover.', 'error');
    } finally { setSaving(false); }
  };

  const filmeNome = (id: number) => filmes.find((f) => f.id === id)?.titulo ?? `#${id}`;
  const salaNome = (id: number) => { const s = salas.find((s) => s.id === id); return s ? `Sala ${s.numero}` : `#${id}`; };

  return (
    <div>
      <PageHeader
        title="Sessões"
        subtitle={`${sessoes.length} sessão${sessoes.length !== 1 ? 'ões' : ''} cadastrada${sessoes.length !== 1 ? 's' : ''}`}
        icon="🕐"
        action={{ label: 'Nova Sessão', onClick: openCreate }}
      />

      {loading ? <Loading /> : (
        <Table
          data={sessoes}
          keyExtractor={(s) => s.id}
          columns={[
            { header: 'Filme', accessor: (s) => filmeNome(s.filmeId) },
            { header: 'Sala', accessor: (s) => salaNome(s.salaId), className: 'w-24' },
            { header: 'Horário', accessor: (s) => new Date(s.horarioExibicao).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }), className: 'w-36' },
            { header: 'Valor', accessor: (s) => `R$ ${s.valorIngresso.toFixed(2)}`, className: 'w-28' },
            {
              header: 'Ações',
              className: 'w-36',
              accessor: (s) => (
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(s)}>Editar</Button>
                  <Button size="sm" variant="danger" onClick={() => setModal({ type: 'delete', sessao: s })}>Excluir</Button>
                </div>
              ),
            },
          ]}
        />
      )}

      {(modal?.type === 'create' || modal?.type === 'edit') && (
        <Modal
          title={modal.type === 'create' ? 'Nova Sessão' : 'Editar Sessão'}
          onClose={() => setModal(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(null)} disabled={saving}>Cancelar</Button>
              <Button onClick={handleSave} loading={saving}>Salvar</Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            <FormField as="select" label="Filme" value={String(form.filmeId)} onChange={(e) => set('filmeId', Number(e.target.value))} required>
              <option value="">Selecione...</option>
              {filmes.map((f) => <option key={f.id} value={f.id}>{f.titulo}</option>)}
            </FormField>
            <FormField as="select" label="Sala" value={String(form.salaId)} onChange={(e) => set('salaId', Number(e.target.value))} required>
              <option value="">Selecione...</option>
              {salas.map((s) => <option key={s.id} value={s.id}>Sala {s.numero} — {s.capacidade} lugares</option>)}
            </FormField>
            <FormField label="Horário de Exibição" type="datetime-local" value={form.horarioExibicao.slice(0, 16)} onChange={(e) => set('horarioExibicao', e.target.value)} required />
            <FormField label="Valor do Ingresso (R$)" type="number" value={String(form.valorIngresso)} onChange={(e) => set('valorIngresso', Number(e.target.value))} min={0} step="0.01" required />
          </div>
        </Modal>
      )}

      {modal?.type === 'delete' && (
        <ConfirmModal
          title="Excluir Sessão"
          message="Tem certeza que deseja excluir esta sessão?"
          onConfirm={handleDelete}
          onClose={() => setModal(null)}
          loading={saving}
        />
      )}
    </div>
  );
}

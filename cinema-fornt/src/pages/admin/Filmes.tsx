import { useEffect, useState } from 'react';
import { filmesService } from '../../services/filmesService';
import { generosService } from '../../services/generosService';
import type { Filme, CreateFilmeDto } from '../../types/filme';
import type { Genero } from '../../types/genero';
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
  | { type: 'edit'; filme: Filme }
  | { type: 'delete'; filme: Filme }
  | null;

const emptyForm = (): CreateFilmeDto => ({
  titulo: '', sinopse: '', classificacaoEtaria: '', duracao: 90,
  elenco: '', generoId: 0, dataInicioExibicao: '', dataFinalExibicao: '',
});

export default function Filmes() {
  const { toast } = useToast();
  const [filmes, setFilmes] = useState<Filme[]>([]);
  const [generos, setGeneros] = useState<Genero[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalState>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<CreateFilmeDto>(emptyForm());

  const load = () => {
    setLoading(true);
    Promise.all([filmesService.findAll(), generosService.findAll()])
      .then(([f, g]) => { setFilmes(f); setGeneros(g); })
      .catch(() => toast('Erro ao carregar dados.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const set = (field: keyof CreateFilmeDto, value: string | number) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const openCreate = () => {
    setForm({ ...emptyForm(), generoId: generos[0]?.id ?? 0 });
    setModal({ type: 'create' });
  };

  const openEdit = (filme: Filme) => {
    setForm({
      titulo: filme.titulo, sinopse: filme.sinopse ?? '',
      classificacaoEtaria: filme.classificacaoEtaria, duracao: filme.duracao,
      elenco: filme.elenco ?? '', generoId: filme.generoId,
      dataInicioExibicao: filme.dataInicioExibicao ?? '',
      dataFinalExibicao: filme.dataFinalExibicao ?? '',
    });
    setModal({ type: 'edit', filme });
  };

  const clean = (f: CreateFilmeDto): CreateFilmeDto => ({
    ...f,
    sinopse: f.sinopse || undefined,
    elenco: f.elenco || undefined,
    dataInicioExibicao: f.dataInicioExibicao || undefined,
    dataFinalExibicao: f.dataFinalExibicao || undefined,
  });

  const handleSave = async () => {
    setSaving(true);
    try {
      if (modal?.type === 'create') {
        await filmesService.create(clean(form));
        toast('Filme criado com sucesso!', 'success');
      } else if (modal?.type === 'edit') {
        await filmesService.update(modal.filme.id, clean(form));
        toast('Filme atualizado!', 'success');
      }
      setModal(null); load();
    } catch (err) {
      toast(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Erro ao salvar.' : 'Erro ao salvar.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (modal?.type !== 'delete') return;
    setSaving(true);
    try {
      await filmesService.remove(modal.filme.id);
      toast('Filme removido!', 'success');
      setModal(null); load();
    } catch (err) {
      toast(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Erro ao remover.' : 'Erro ao remover.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const generoNome = (id: number) => generos.find((g) => g.id === id)?.nome ?? '—';

  return (
    <div>
      <PageHeader
        title="Filmes"
        subtitle={`${filmes.length} filme${filmes.length !== 1 ? 's' : ''} cadastrado${filmes.length !== 1 ? 's' : ''}`}
        icon="🎬"
        action={{ label: 'Novo Filme', onClick: openCreate }}
      />

      {loading ? <Loading /> : (
        <Table
          data={filmes}
          keyExtractor={(f) => f.id}
          columns={[
            { header: 'Título', accessor: 'titulo' },
            { header: 'Gênero', accessor: (f) => generoNome(f.generoId), className: 'w-32' },
            { header: 'Class.', accessor: 'classificacaoEtaria', className: 'w-20' },
            { header: 'Duração', accessor: (f) => `${f.duracao} min`, className: 'w-24' },
            {
              header: 'Ações',
              className: 'w-36',
              accessor: (f) => (
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(f)}>Editar</Button>
                  <Button size="sm" variant="danger" onClick={() => setModal({ type: 'delete', filme: f })}>Excluir</Button>
                </div>
              ),
            },
          ]}
        />
      )}

      {(modal?.type === 'create' || modal?.type === 'edit') && (
        <Modal
          title={modal.type === 'create' ? 'Novo Filme' : 'Editar Filme'}
          onClose={() => setModal(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(null)} disabled={saving}>Cancelar</Button>
              <Button onClick={handleSave} loading={saving}>Salvar</Button>
            </>
          }
        >
          <div className="flex flex-col gap-4">
            <FormField label="Título" value={form.titulo} onChange={(e) => set('titulo', e.target.value)} required />
            <FormField as="textarea" label="Sinopse" value={form.sinopse ?? ''} onChange={(e) => set('sinopse', e.target.value)} />
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Classificação" value={form.classificacaoEtaria} onChange={(e) => set('classificacaoEtaria', e.target.value)} placeholder="Ex: 14" required />
              <FormField label="Duração (min)" type="number" value={String(form.duracao)} onChange={(e) => set('duracao', Number(e.target.value))} min={1} required />
            </div>
            <FormField label="Elenco" value={form.elenco ?? ''} onChange={(e) => set('elenco', e.target.value)} placeholder="Ator A, Ator B..." />
            <FormField as="select" label="Gênero" value={String(form.generoId)} onChange={(e) => set('generoId', Number(e.target.value))} required>
              <option value="">Selecione...</option>
              {generos.map((g) => <option key={g.id} value={g.id}>{g.nome}</option>)}
            </FormField>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Início exibição" type="date" value={form.dataInicioExibicao ?? ''} onChange={(e) => set('dataInicioExibicao', e.target.value)} />
              <FormField label="Fim exibição" type="date" value={form.dataFinalExibicao ?? ''} onChange={(e) => set('dataFinalExibicao', e.target.value)} />
            </div>
          </div>
        </Modal>
      )}

      {modal?.type === 'delete' && (
        <ConfirmModal
          title="Excluir Filme"
          message={`Tem certeza que deseja excluir "${modal.filme.titulo}"?`}
          onConfirm={handleDelete}
          onClose={() => setModal(null)}
          loading={saving}
        />
      )}
    </div>
  );
}

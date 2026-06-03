import { useEffect, useState } from 'react';
import { generosService } from '../../services/generosService';
import type { Genero, CreateGeneroDto } from '../../types/genero';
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
  | { type: 'edit'; genero: Genero }
  | { type: 'delete'; genero: Genero }
  | null;

export default function Generos() {
  const { toast } = useToast();
  const [generos, setGeneros] = useState<Genero[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<ModalState>(null);
  const [saving, setSaving] = useState(false);
  const [nome, setNome] = useState('');

  const load = () => {
    setLoading(true);
    generosService
      .findAll()
      .then(setGeneros)
      .catch(() => toast('Erro ao carregar gêneros.', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => { setNome(''); setModal({ type: 'create' }); };
  const openEdit = (genero: Genero) => { setNome(genero.nome); setModal({ type: 'edit', genero }); };

  const handleSave = async () => {
    if (!nome.trim()) return;
    setSaving(true);
    try {
      const dto: CreateGeneroDto = { nome: nome.trim() };
      if (modal?.type === 'create') {
        await generosService.create(dto);
        toast('Gênero criado com sucesso!', 'success');
      } else if (modal?.type === 'edit') {
        await generosService.update(modal.genero.id, dto);
        toast('Gênero atualizado!', 'success');
      }
      setModal(null);
      load();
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
      await generosService.remove(modal.genero.id);
      toast('Gênero removido!', 'success');
      setModal(null);
      load();
    } catch (err) {
      toast(axios.isAxiosError(err) ? err.response?.data?.message ?? 'Erro ao remover.' : 'Erro ao remover.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Gêneros"
        subtitle={`${generos.length} gênero${generos.length !== 1 ? 's' : ''} cadastrado${generos.length !== 1 ? 's' : ''}`}
        icon="🏷️"
        action={{ label: 'Novo Gênero', onClick: openCreate }}
      />

      {loading ? (
        <Loading />
      ) : (
        <Table
          data={generos}
          keyExtractor={(g) => g.id}
          columns={[
            { header: 'ID', accessor: 'id', className: 'w-16 text-slate-500' },
            { header: 'Nome', accessor: 'nome' },
            {
              header: 'Ações',
              className: 'w-36',
              accessor: (g) => (
                <div className="flex justify-end gap-2">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(g)}>
                    Editar
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => setModal({ type: 'delete', genero: g })}>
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
          title={modal.type === 'create' ? 'Novo Gênero' : 'Editar Gênero'}
          onClose={() => setModal(null)}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModal(null)} disabled={saving}>Cancelar</Button>
              <Button onClick={handleSave} loading={saving}>Salvar</Button>
            </>
          }
        >
          <FormField
            label="Nome do gênero"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex: Ação, Drama, Comédia..."
            required
            autoFocus
          />
        </Modal>
      )}

      {modal?.type === 'delete' && (
        <ConfirmModal
          title="Excluir Gênero"
          message={`Tem certeza que deseja excluir o gênero "${modal.genero.nome}"? Esta ação não pode ser desfeita.`}
          onConfirm={handleDelete}
          onClose={() => setModal(null)}
          loading={saving}
        />
      )}
    </div>
  );
}

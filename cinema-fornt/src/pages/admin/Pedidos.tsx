import { useEffect, useState } from 'react';
import { pedidosService } from '../../services/pedidosService';
import type { Pedido } from '../../types/pedido';
import Table from '../../components/Table';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import { useToast } from '../../components/Toast';

export default function PedidosAdmin() {
  const { toast } = useToast();
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);

  const totalReceita = pedidos.reduce((s, p) => s + p.valorTotal, 0);

  useEffect(() => {
    pedidosService.findAll()
      .then(setPedidos)
      .catch(() => toast('Erro ao carregar pedidos.', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  return (
    <div>
      <PageHeader
        title="Pedidos"
        subtitle={`${pedidos.length} pedido${pedidos.length !== 1 ? 's' : ''} · Receita total: R$ ${totalReceita.toFixed(2)}`}
        icon="🛒"
      />

      {loading ? <Loading /> : (
        <Table
          data={pedidos}
          keyExtractor={(p) => p.id}
          columns={[
            { header: 'ID', accessor: 'id', className: 'w-16 text-slate-500' },
            {
              header: 'Data/Hora',
              accessor: (p) =>
                new Date(p.dataHora).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }),
              className: 'w-36',
            },
            {
              header: 'Ingressos',
              accessor: (p) =>
                p.ingressos?.map((pi) => `#${pi.ingressoId}`).join(', ') ?? '—',
            },
            {
              header: 'Lanches',
              accessor: (p) =>
                p.lanches?.length
                  ? p.lanches.map((pl) => pl.lanche?.nome ?? `#${pl.lancheId}`).join(', ')
                  : <span className="text-slate-600">—</span>,
            },
            { header: 'Meias', accessor: 'qtdMeia', className: 'w-20' },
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
        />
      )}
    </div>
  );
}

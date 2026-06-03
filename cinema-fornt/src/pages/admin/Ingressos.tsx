import { useEffect, useState } from 'react';
import { ingressosService } from '../../services/ingressosService';
import type { Ingresso } from '../../types/ingresso';
import Table from '../../components/Table';
import Loading from '../../components/Loading';
import PageHeader from '../../components/PageHeader';
import { useToast } from '../../components/Toast';

export default function IngressosAdmin() {
  const { toast } = useToast();
  const [ingressos, setIngressos] = useState<Ingresso[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ingressosService.findAll()
      .then(setIngressos)
      .catch(() => toast('Erro ao carregar ingressos.', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  return (
    <div>
      <PageHeader
        title="Ingressos"
        subtitle={`${ingressos.length} ingresso${ingressos.length !== 1 ? 's' : ''} vendido${ingressos.length !== 1 ? 's' : ''}`}
        icon="🎟️"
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
                <span className="font-semibold" style={{ color: '#34d399' }}>
                  R$ {i.valorPago.toFixed(2)}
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

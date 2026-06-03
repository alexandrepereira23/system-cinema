import { useEffect, useState } from 'react';
import { sessoesService } from '../services/sessoesService';
import type { Sessao } from '../types/sessao';
import Loading from '../components/Loading';
import { useToast } from '../components/Toast';

function formatDate(iso: string) {
  return new Date(iso).toLocaleString('pt-BR', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function isToday(iso: string) {
  const today = new Date().toDateString();
  return new Date(iso).toDateString() === today;
}

export default function SessoesPublico() {
  const { toast } = useToast();
  const [sessoes, setSessoes] = useState<Sessao[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    sessoesService
      .findAll()
      .then(setSessoes)
      .catch(() => toast('Erro ao carregar sessões.', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) return <Loading />;

  return (
    <div>
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <span
            className="text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full"
            style={{ background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.2)' }}
          >
            Programação
          </span>
        </div>
        <h1 className="text-3xl font-bold text-slate-100">Sessões</h1>
        <p className="mt-1 text-slate-500 text-sm">
          {sessoes.length > 0 ? `${sessoes.length} sessão${sessoes.length > 1 ? 'ões' : ''} disponível` : ''}
        </p>
      </div>

      {sessoes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-slate-600">
          <span className="text-4xl">🕐</span>
          <p>Nenhuma sessão disponível no momento.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sessoes.map((s) => (
            <div
              key={s.id}
              className="flex flex-col gap-4 rounded-2xl p-5 transition-all duration-200 hover:-translate-y-0.5"
              style={{
                background: '#13131a',
                border: '1px solid rgba(255,255,255,0.07)',
                boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(245,158,11,0.25)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.07)';
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-semibold text-slate-100 leading-tight">
                    {s.filme?.titulo ?? `Sessão #${s.id}`}
                  </h2>
                  {s.filme?.classificacaoEtaria && (
                    <span className="mt-1 inline-block text-xs text-slate-500">
                      {s.filme.classificacaoEtaria} anos
                    </span>
                  )}
                </div>
                {isToday(s.horarioExibicao) && (
                  <span
                    className="shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold"
                    style={{ background: 'rgba(16,185,129,0.15)', color: '#34d399' }}
                  >
                    Hoje
                  </span>
                )}
              </div>

              <div
                className="flex items-center justify-between text-sm pt-3"
                style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
              >
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-slate-500">🕐 Horário</span>
                  <span className="text-slate-300 font-medium">{formatDate(s.horarioExibicao)}</span>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-xs text-slate-500">🏛️ Sala {s.sala?.numero ?? s.salaId}</span>
                  <span
                    className="text-lg font-bold"
                    style={{
                      background: 'linear-gradient(135deg, #f59e0b, #ef4444)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}
                  >
                    R$ {s.valorIngresso.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

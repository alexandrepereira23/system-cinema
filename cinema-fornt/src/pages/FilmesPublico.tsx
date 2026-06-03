import { useEffect, useState } from 'react';
import { filmesService } from '../services/filmesService';
import type { Filme } from '../types/filme';
import Loading from '../components/Loading';
import { useToast } from '../components/Toast';

const ratingColors: Record<string, string> = {
  L: '#10b981',
  '10': '#f59e0b',
  '12': '#f59e0b',
  '14': '#ef4444',
  '16': '#ef4444',
  '18': '#6b21a8',
};

const gradients = [
  'linear-gradient(135deg, #1e1b4b, #312e81)',
  'linear-gradient(135deg, #0c1445, #1e3a8a)',
  'linear-gradient(135deg, #14192c, #1e1b4b)',
  'linear-gradient(135deg, #1a0533, #4c1d95)',
  'linear-gradient(135deg, #0d1b2a, #1e3a5f)',
  'linear-gradient(135deg, #1a1a2e, #16213e)',
];

export default function FilmesPublico() {
  const { toast } = useToast();
  const [filmes, setFilmes] = useState<Filme[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    filmesService
      .findAll()
      .then(setFilmes)
      .catch(() => toast('Erro ao carregar filmes.', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) return <Loading />;

  return (
    <div>
      {/* Hero header */}
      <div className="mb-10">
        <div className="flex items-center gap-2 mb-2">
          <span
            className="text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full"
            style={{ background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.2)' }}
          >
            Em Cartaz
          </span>
        </div>
        <h1 className="text-3xl font-bold text-slate-100">Filmes</h1>
        <p className="mt-1 text-slate-500 text-sm">
          {filmes.length > 0 ? `${filmes.length} filme${filmes.length > 1 ? 's' : ''} disponíveis` : ''}
        </p>
      </div>

      {filmes.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-20 text-slate-600">
          <span className="text-4xl">🎬</span>
          <p>Nenhum filme disponível no momento.</p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filmes.map((filme, i) => {
            const ratingColor = ratingColors[filme.classificacaoEtaria] ?? '#6366f1';
            const gradient = gradients[i % gradients.length];

            return (
              <div
                key={filme.id}
                className="group flex flex-col rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1"
                style={{
                  background: '#13131a',
                  border: '1px solid rgba(255,255,255,0.07)',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLDivElement).style.boxShadow = '0 8px 40px rgba(99,102,241,0.2)';
                  (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(99,102,241,0.3)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLDivElement).style.boxShadow = '0 4px 20px rgba(0,0,0,0.3)';
                  (e.currentTarget as HTMLDivElement).style.borderColor = 'rgba(255,255,255,0.07)';
                }}
              >
                {/* Poster placeholder */}
                <div
                  className="relative h-44 flex items-center justify-center overflow-hidden"
                  style={{ background: gradient }}
                >
                  <span className="text-5xl opacity-60">🎬</span>
                  {/* Classificação badge */}
                  <div
                    className="absolute top-3 right-3 flex h-7 w-7 items-center justify-center rounded-lg text-xs font-bold text-white"
                    style={{ background: ratingColor }}
                  >
                    {filme.classificacaoEtaria}
                  </div>
                  {/* Genre tag */}
                  {filme.genero && (
                    <div
                      className="absolute bottom-3 left-3 px-2 py-1 rounded-lg text-xs font-medium text-slate-300"
                      style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
                    >
                      {filme.genero.nome}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex flex-1 flex-col p-4 gap-2">
                  <h2 className="font-semibold text-slate-100 leading-tight line-clamp-2">
                    {filme.titulo}
                  </h2>
                  {filme.sinopse && (
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                      {filme.sinopse}
                    </p>
                  )}
                  <div
                    className="mt-auto flex items-center gap-3 pt-3 text-xs text-slate-500"
                    style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    <span className="flex items-center gap-1">
                      <span>⏱</span> {filme.duracao} min
                    </span>
                    {filme.elenco && (
                      <span className="truncate flex items-center gap-1">
                        <span>🎭</span>
                        <span className="truncate">{filme.elenco}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

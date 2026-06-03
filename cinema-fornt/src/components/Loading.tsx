export default function Loading({ text = 'Carregando...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20">
      <div className="relative h-10 w-10">
        <div
          className="absolute inset-0 rounded-full animate-spin"
          style={{
            background: 'conic-gradient(from 0deg, #6366f1, #8b5cf6, transparent)',
          }}
        />
        <div
          className="absolute inset-1 rounded-full"
          style={{ background: '#0c0c12' }}
        />
      </div>
      <span className="text-sm font-medium text-slate-500">{text}</span>
    </div>
  );
}

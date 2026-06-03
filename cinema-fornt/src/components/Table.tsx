interface Column<T> {
  header: string;
  accessor: keyof T | ((row: T) => React.ReactNode);
  className?: string;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string | number;
  emptyMessage?: string;
}

export default function Table<T>({
  columns,
  data,
  keyExtractor,
  emptyMessage = 'Nenhum registro encontrado.',
}: TableProps<T>) {
  return (
    <div
      className="overflow-x-auto rounded-xl"
      style={{
        background: '#13131a',
        border: '1px solid rgba(255,255,255,0.07)',
        boxShadow: '0 4px 24px rgba(0,0,0,0.3)',
      }}
    >
      <table className="w-full text-sm">
        <thead>
          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
            {columns.map((col) => (
              <th
                key={String(col.header)}
                className={`px-5 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 ${col.className ?? ''}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="px-5 py-14 text-center text-sm text-slate-600"
              >
                <div className="flex flex-col items-center gap-2">
                  <span className="text-2xl opacity-40">📭</span>
                  {emptyMessage}
                </div>
              </td>
            </tr>
          ) : (
            data.map((row, rowIdx) => (
              <tr
                key={keyExtractor(row)}
                className="transition-colors"
                style={{
                  borderBottom: rowIdx < data.length - 1 ? '1px solid rgba(255,255,255,0.04)' : undefined,
                  background: rowIdx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)',
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLTableRowElement).style.background = 'rgba(99,102,241,0.06)';
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLTableRowElement).style.background =
                    rowIdx % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.015)';
                }}
              >
                {columns.map((col, i) => (
                  <td key={i} className={`px-5 py-3.5 text-slate-300 ${col.className ?? ''}`}>
                    {typeof col.accessor === 'function'
                      ? col.accessor(row)
                      : String(row[col.accessor] ?? '—')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

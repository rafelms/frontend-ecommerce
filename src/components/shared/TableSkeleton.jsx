/**
 * TableSkeleton — placeholder animado para tabelas admin enquanto a API carrega.
 * Substitui o PageLoader centralizado, evitando layout shift.
 * @param {number} rows  — linhas de esqueleto (default 5)
 * @param {number} cols  — colunas de esqueleto (default 5)
 */
export default function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="animate-pulse" aria-label="Carregando...">
      {/* Header da tabela */}
      <div className="flex gap-4 px-4 py-3 border-b border-slate-100 dark:border-slate-800">
        {Array.from({ length: cols }).map((_, i) => (
          <div
            key={i}
            className="h-3 rounded bg-slate-200 dark:bg-slate-800"
            style={{ flex: i === 0 ? '0 0 40px' : '1 1 0' }}
          />
        ))}
      </div>
      {/* Linhas */}
      {Array.from({ length: rows }).map((_, rowIdx) => (
        <div
          key={rowIdx}
          className="flex items-center gap-4 px-4 py-4 border-b border-slate-50 dark:border-slate-800/50 last:border-0"
        >
          {Array.from({ length: cols }).map((_, colIdx) => (
            <div
              key={colIdx}
              className="h-4 rounded bg-slate-100 dark:bg-slate-800"
              style={{
                flex: colIdx === 0 ? '0 0 40px' : '1 1 0',
                opacity: 1 - colIdx * 0.1,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

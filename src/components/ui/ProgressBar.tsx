export function ProgressBar({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div className="flex justify-between items-baseline mb-1">
        <span className="text-sm font-medium text-brand-800">
          {done} de {total} itens concluídos
        </span>
        <span className="text-sm font-semibold text-brand-600">{pct}%</span>
      </div>
      <div className="h-3 w-full rounded-full bg-brand-100 overflow-hidden">
        <div
          className="h-full rounded-full bg-brand-600 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

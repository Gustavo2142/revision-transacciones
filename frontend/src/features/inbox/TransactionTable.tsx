import { AlertCircle, ChevronLeft, ChevronRight, Inbox, RefreshCw } from 'lucide-react';
import type { PageResponse, TransactionListItem } from '../../api/types';
import { AlertTypeBadge, StatusBadge } from '../../components/StatusBadge';
import { formatClp, formatDateTime } from '../../utils/format';

interface TransactionTableProps {
  data: PageResponse<TransactionListItem> | null;
  loading: boolean;
  error: string | null;
  selectedId: number | null;
  onSelect: (id: number) => void;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onResetFilters: () => void;
}

export function TransactionTable({
  data,
  loading,
  error,
  selectedId,
  onSelect,
  onPageChange,
  onRetry,
  onResetFilters,
}: TransactionTableProps) {
  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-xl border border-rose-200 bg-rose-50/70 px-6 py-12 text-center"
      >
        <AlertCircle className="h-8 w-8 text-rose-600" />
        <h3 className="mt-3 text-sm font-semibold text-rose-900">
          No pudimos cargar las transacciones
        </h3>
        <p className="mt-1 max-w-md text-sm text-rose-700">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Reintentar
        </button>
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="divide-y divide-slate-100">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="flex items-center justify-between gap-4 px-4 py-3.5">
              <div className="space-y-2">
                <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-48 animate-pulse rounded bg-slate-100" />
              </div>
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
              <div className="h-5 w-20 animate-pulse rounded-full bg-slate-200" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-14 text-center shadow-xs">
        <Inbox className="h-8 w-8 text-slate-400" />
        <h3 className="mt-3 text-sm font-semibold text-slate-900">
          No hay transacciones que coincidan con los filtros
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Prueba ajustando el rango de fechas, montos o el estado de revisión.
        </p>
        <button
          type="button"
          onClick={onResetFilters}
          className="mt-4 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          Limpiar filtros
        </button>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="px-4 py-3">
                Referencia / Fecha
              </th>
              <th scope="col" className="px-4 py-3">
                Comercio / Cliente
              </th>
              <th scope="col" className="px-4 py-3 text-right">
                Monto (CLP)
              </th>
              <th scope="col" className="px-4 py-3">
                Tipo de alerta
              </th>
              <th scope="col" className="px-4 py-3">
                Estado
              </th>
            </tr>
          </thead>
          <tbody className={`divide-y divide-slate-100 ${loading ? 'opacity-60' : ''}`}>
            {data.items.map((tx) => {
              const isSelected = tx.id === selectedId;
              return (
                <tr
                  key={tx.id}
                  onClick={() => onSelect(tx.id)}
                  data-testid={`tx-row-${tx.externalRef}`}
                  className={`cursor-pointer transition hover:bg-slate-50 ${
                    isSelected ? 'bg-slate-100/90' : 'bg-white'
                  }`}
                >
                  <td className="whitespace-nowrap px-4 py-3">
                    <div className="font-mono text-xs font-semibold text-slate-900">
                      {tx.externalRef}
                    </div>
                    <div className="mt-0.5 text-xs text-slate-500 tabular-nums">
                      {formatDateTime(tx.occurredAt)}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{tx.merchantName}</div>
                    <div className="mt-0.5 text-xs text-slate-500">
                      {tx.customerName} · <span className="font-mono">{tx.customerAccount}</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-900 tabular-nums">
                    {formatClp(tx.amountClp)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <AlertTypeBadge type={tx.alert?.alertType} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <StatusBadge status={tx.alert?.status ?? null} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/70 px-4 py-3 text-xs text-slate-600">
        <div>
          Mostrando página <span className="font-semibold text-slate-900">{data.page + 1}</span> de{' '}
          <span className="font-semibold text-slate-900">{Math.max(1, data.totalPages)}</span> ·{' '}
          <span className="font-semibold text-slate-900 tabular-nums">{data.totalElements}</span>{' '}
          resultados
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!data.hasPrevious}
            onClick={() => onPageChange(data.page - 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Anterior
          </button>
          <button
            type="button"
            disabled={!data.hasNext}
            onClick={() => onPageChange(data.page + 1)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            Siguiente
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

import { Search, RotateCcw } from 'lucide-react';
import type { AlertStatus, TransactionFilters } from '../../api/types';

interface FilterBarProps {
  filters: TransactionFilters;
  onChange: (next: Partial<TransactionFilters>) => void;
  onReset: () => void;
}

export function FilterBar({ filters, onChange, onReset }: FilterBarProps) {
  const hasActiveFilters = Boolean(
    filters.search ||
      filters.dateFrom ||
      filters.dateTo ||
      filters.minAmount ||
      filters.maxAmount ||
      filters.status ||
      filters.alertType
  );

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-6">
        <div className="lg:col-span-2">
          <label htmlFor="filter-search" className="block text-xs font-medium text-slate-600">
            Buscar
          </label>
          <div className="relative mt-1">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="filter-search"
              type="text"
              placeholder="Ref., comercio, cliente o cuenta..."
              value={filters.search}
              onChange={(e) => onChange({ search: e.target.value, page: 0 })}
              className="block w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-status" className="block text-xs font-medium text-slate-600">
            Estado de revisión
          </label>
          <select
            id="filter-status"
            value={filters.status}
            onChange={(e) => onChange({ status: e.target.value as AlertStatus | '', page: 0 })}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          >
            <option value="">Todos los estados</option>
            <option value="PENDIENTE">Pendiente</option>
            <option value="EN_REVISION">En revisión</option>
            <option value="REVISADA">Revisada</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-alert-type" className="block text-xs font-medium text-slate-600">
            Tipo de alerta
          </label>
          <select
            id="filter-alert-type"
            value={filters.alertType}
            onChange={(e) =>
              onChange({
                alertType: e.target.value as TransactionFilters['alertType'],
                page: 0,
              })
            }
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          >
            <option value="">Todas</option>
            <option value="CON_ALERTA">Solo con alerta</option>
            <option value="MONTO_SOBRE_UMBRAL">Monto sobre umbral</option>
            <option value="POSIBLE_DUPLICADO">Posible duplicado</option>
            <option value="MULTIPLE">Monto + Duplicado</option>
            <option value="SIN_ALERTA">Sin alerta</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-date-from" className="block text-xs font-medium text-slate-600">
            Desde
          </label>
          <input
            id="filter-date-from"
            type="date"
            value={filters.dateFrom}
            onChange={(e) => onChange({ dateFrom: e.target.value, page: 0 })}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>

        <div>
          <label htmlFor="filter-date-to" className="block text-xs font-medium text-slate-600">
            Hasta
          </label>
          <input
            id="filter-date-to"
            type="date"
            value={filters.dateTo}
            onChange={(e) => onChange({ dateTo: e.target.value, page: 0 })}
            className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-end justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-40">
            <label htmlFor="filter-min-amount" className="block text-xs font-medium text-slate-600">
              Monto mínimo (CLP)
            </label>
            <input
              id="filter-min-amount"
              type="number"
              min={0}
              step={10000}
              placeholder="Ej. 500000"
              value={filters.minAmount}
              onChange={(e) => onChange({ minAmount: e.target.value, page: 0 })}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 tabular-nums focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>

          <div className="w-40">
            <label htmlFor="filter-max-amount" className="block text-xs font-medium text-slate-600">
              Monto máximo (CLP)
            </label>
            <input
              id="filter-max-amount"
              type="number"
              min={0}
              step={10000}
              placeholder="Ej. 3000000"
              value={filters.maxAmount}
              onChange={(e) => onChange({ maxAmount: e.target.value, page: 0 })}
              className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-900 tabular-nums focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}

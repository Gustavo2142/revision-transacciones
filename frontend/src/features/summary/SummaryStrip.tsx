import { AlertTriangle, Clock, CheckCircle2, Layers } from 'lucide-react';
import type { AlertStatus, SummaryCounts } from '../../api/types';
import { formatClp } from '../../utils/format';

interface SummaryStripProps {
  summary: SummaryCounts | null;
  loading: boolean;
  activeStatus: AlertStatus | '';
  activeAlertType: string;
  onSelectStatus: (status: AlertStatus | '') => void;
  onSelectAllAlerts: () => void;
}

export function SummaryStrip({
  summary,
  loading,
  activeStatus,
  activeAlertType,
  onSelectStatus,
  onSelectAllAlerts,
}: SummaryStripProps) {
  const cards = [
    {
      key: 'PENDIENTE' as const,
      label: 'Pendientes',
      value: summary?.pendiente ?? 0,
      icon: AlertTriangle,
      accent: 'text-amber-700 bg-amber-50 border-amber-200',
      activeRing: 'ring-2 ring-amber-500 border-amber-400',
      isActive: activeStatus === 'PENDIENTE',
      onClick: () => onSelectStatus(activeStatus === 'PENDIENTE' ? '' : 'PENDIENTE'),
    },
    {
      key: 'EN_REVISION' as const,
      label: 'En revisión',
      value: summary?.enRevision ?? 0,
      icon: Clock,
      accent: 'text-blue-700 bg-blue-50 border-blue-200',
      activeRing: 'ring-2 ring-blue-500 border-blue-400',
      isActive: activeStatus === 'EN_REVISION',
      onClick: () => onSelectStatus(activeStatus === 'EN_REVISION' ? '' : 'EN_REVISION'),
    },
    {
      key: 'REVISADA' as const,
      label: 'Revisadas',
      value: summary?.revisada ?? 0,
      icon: CheckCircle2,
      accent: 'text-emerald-700 bg-emerald-50 border-emerald-200',
      activeRing: 'ring-2 ring-emerald-500 border-emerald-400',
      isActive: activeStatus === 'REVISADA',
      onClick: () => onSelectStatus(activeStatus === 'REVISADA' ? '' : 'REVISADA'),
    },
    {
      key: 'ALL' as const,
      label: 'Total alertas',
      value: summary?.totalAlerts ?? 0,
      icon: Layers,
      accent: 'text-slate-700 bg-slate-100 border-slate-200',
      activeRing: 'ring-2 ring-slate-700 border-slate-400',
      isActive: activeStatus === '' && activeAlertType === 'CON_ALERTA',
      onClick: onSelectAllAlerts,
    },
  ];

  return (
    <section aria-label="Resumen de alertas" className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-800">Resumen de alertas</h2>
        {summary && (
          <p className="text-xs text-slate-500">
            Reglas activas: umbral ≥{' '}
            <span className="font-medium text-slate-700 tabular-nums">
              {formatClp(summary.highAmountThresholdClp)}
            </span>{' '}
            · duplicados en{' '}
            <span className="font-medium text-slate-700 tabular-nums">
              {summary.duplicateWindowMinutes} min
            </span>{' '}
            · {summary.totalTransactions} transacciones totales
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.key}
              type="button"
              onClick={card.onClick}
              data-testid={`summary-card-${card.key}`}
              className={`group flex items-center justify-between rounded-xl border bg-white p-4 text-left shadow-xs transition hover:border-slate-300 hover:bg-slate-50/70 ${
                card.isActive ? card.activeRing : 'border-slate-200'
              }`}
            >
              <div>
                <p className="text-xs font-medium text-slate-500">{card.label}</p>
                {loading && !summary ? (
                  <div className="mt-1.5 h-7 w-12 animate-pulse rounded bg-slate-200" />
                ) : (
                  <p className="mt-1 text-2xl font-semibold text-slate-900 tabular-nums">
                    {card.value}
                  </p>
                )}
              </div>
              <div className={`rounded-lg border p-2 ${card.accent}`}>
                <Icon className="h-4 w-4" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

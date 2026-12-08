import type { AlertStatus, AlertType } from '../api/types';
import { alertTypeLabel, statusLabel } from '../utils/format';

export function StatusBadge({ status }: { status: AlertStatus | null }) {
  const styles: Record<AlertStatus | 'NONE', string> = {
    PENDIENTE: 'bg-amber-50 text-amber-800 ring-amber-600/20',
    EN_REVISION: 'bg-blue-50 text-blue-800 ring-blue-600/20',
    REVISADA: 'bg-emerald-50 text-emerald-800 ring-emerald-600/20',
    NONE: 'bg-slate-100 text-slate-600 ring-slate-500/15',
  };

  const dots: Record<AlertStatus | 'NONE', string> = {
    PENDIENTE: 'bg-amber-500',
    EN_REVISION: 'bg-blue-500',
    REVISADA: 'bg-emerald-500',
    NONE: 'bg-slate-400',
  };

  const key = status ?? 'NONE';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${styles[key]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dots[key]}`} aria-hidden="true" />
      {statusLabel(status)}
    </span>
  );
}

export function AlertTypeBadge({ type }: { type: AlertType | null | undefined }) {
  if (!type) {
    return <span className="text-xs text-slate-400">Sin alerta</span>;
  }

  const styles: Record<AlertType, string> = {
    MONTO_SOBRE_UMBRAL: 'bg-orange-50 text-orange-800 border-orange-200',
    POSIBLE_DUPLICADO: 'bg-purple-50 text-purple-800 border-purple-200',
    MULTIPLE: 'bg-rose-50 text-rose-800 border-rose-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${styles[type]}`}
    >
      {alertTypeLabel(type)}
    </span>
  );
}

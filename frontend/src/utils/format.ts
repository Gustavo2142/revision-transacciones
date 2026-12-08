import type { AlertStatus, AlertType } from '../api/types';

const clpFormatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

const dateTimeFormatter = new Intl.DateTimeFormat('es-CL', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatClp(amount: number): string {
  return clpFormatter.format(amount);
}

export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso));
}

export function statusLabel(status: AlertStatus | null): string {
  switch (status) {
    case 'PENDIENTE':
      return 'Pendiente';
    case 'EN_REVISION':
      return 'En revisión';
    case 'REVISADA':
      return 'Revisada';
    default:
      return 'Sin alerta';
  }
}

export function alertTypeLabel(type: AlertType | null | undefined): string {
  switch (type) {
    case 'MONTO_SOBRE_UMBRAL':
      return 'Monto sobre umbral';
    case 'POSIBLE_DUPLICADO':
      return 'Posible duplicado';
    case 'MULTIPLE':
      return 'Monto + Duplicado';
    default:
      return 'Sin alerta';
  }
}

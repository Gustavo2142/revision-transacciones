export type AlertStatus = 'PENDIENTE' | 'EN_REVISION' | 'REVISADA';

export type AlertType = 'MONTO_SOBRE_UMBRAL' | 'POSIBLE_DUPLICADO' | 'MULTIPLE';

export interface UserProfile {
  email: string;
  fullName: string;
  role: string;
}

export interface LoginResponse {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  user: UserProfile;
}

export interface AlertSummary {
  id: number;
  alertType: AlertType;
  ruleCodes: string;
  explanation: string;
  status: AlertStatus;
  analystNote: string | null;
  updatedBy: string | null;
  updatedAt: string;
}

export interface AlertHistoryEntry {
  id: number;
  changedBy: string;
  changedAt: string;
  previousStatus: AlertStatus | null;
  newStatus: AlertStatus;
  note: string | null;
}

export interface TransactionListItem {
  id: number;
  externalRef: string;
  occurredAt: string;
  amountClp: number;
  currency: string;
  merchantName: string;
  merchantCategory: string;
  customerName: string;
  customerAccount: string;
  channel: string;
  alert: AlertSummary | null;
}

export interface TransactionDetail extends TransactionListItem {
  description: string;
  history: AlertHistoryEntry[];
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface SummaryCounts {
  pendiente: number;
  enRevision: number;
  revisada: number;
  totalAlerts: number;
  totalTransactions: number;
  highAmountThresholdClp: number;
  duplicateWindowMinutes: number;
}

export interface TransactionFilters {
  search: string;
  dateFrom: string;
  dateTo: string;
  minAmount: string;
  maxAmount: string;
  status: AlertStatus | '';
  alertType: AlertType | 'CON_ALERTA' | 'SIN_ALERTA' | '';
  page: number;
  size: number;
}

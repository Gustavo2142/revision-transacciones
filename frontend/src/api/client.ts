import type {
  AlertStatus,
  LoginResponse,
  PageResponse,
  SummaryCounts,
  TransactionDetail,
  TransactionFilters,
  TransactionListItem,
  UserProfile,
} from './types';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');
const TOKEN_STORAGE_KEY = 'revision_tx_token';

export class ApiClientError extends Error {
  status: number;
  details: string[];

  constructor(message: string, status: number, details: string[] = []) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.details = details;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    let message = 'No fue posible completar la operación.';
    let details: string[] = [];
    try {
      const payload = await response.json();
      if (payload?.message) message = payload.message;
      if (Array.isArray(payload?.details)) details = payload.details;
    } catch {
      // Fallback to default message
    }
    throw new ApiClientError(message, response.status, details);
  }

  return (await response.json()) as T;
}

export const api = {
  login(email: string, password: string): Promise<LoginResponse> {
    return request<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  me(): Promise<UserProfile> {
    return request<UserProfile>('/api/auth/me');
  },

  getSummary(): Promise<SummaryCounts> {
    return request<SummaryCounts>('/api/summary');
  },

  listTransactions(filters: TransactionFilters): Promise<PageResponse<TransactionListItem>> {
    const params = new URLSearchParams();
    params.set('page', String(filters.page));
    params.set('size', String(filters.size));
    if (filters.search.trim()) params.set('search', filters.search.trim());
    if (filters.dateFrom) params.set('dateFrom', `${filters.dateFrom}T00:00:00-03:00`);
    if (filters.dateTo) params.set('dateTo', `${filters.dateTo}T23:59:59-03:00`);
    if (filters.minAmount.trim()) params.set('minAmount', filters.minAmount.trim());
    if (filters.maxAmount.trim()) params.set('maxAmount', filters.maxAmount.trim());
    if (filters.status) params.set('status', filters.status);
    if (filters.alertType) params.set('alertType', filters.alertType);

    return request<PageResponse<TransactionListItem>>(`/api/transactions?${params.toString()}`);
  },

  getTransactionDetail(id: number): Promise<TransactionDetail> {
    return request<TransactionDetail>(`/api/transactions/${id}`);
  },

  reviewAlert(alertId: number, status: AlertStatus, note: string): Promise<TransactionDetail> {
    return request<TransactionDetail>(`/api/alerts/${alertId}/review`, {
      method: 'PATCH',
      body: JSON.stringify({ status, note }),
    });
  },
};

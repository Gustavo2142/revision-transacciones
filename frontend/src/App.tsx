import { useCallback, useEffect, useState } from 'react';
import { LogOut, ShieldCheck, BookOpen } from 'lucide-react';
import { api, ApiClientError, getStoredToken, setStoredToken } from './api/client';
import type {
  AlertStatus,
  PageResponse,
  SummaryCounts,
  TransactionDetail,
  TransactionFilters,
  TransactionListItem,
  UserProfile,
} from './api/types';
import { LoginScreen } from './features/auth/LoginScreen';
import { SummaryStrip } from './features/summary/SummaryStrip';
import { FilterBar } from './features/inbox/FilterBar';
import { TransactionTable } from './features/inbox/TransactionTable';
import { TransactionDetailPanel } from './features/detail/TransactionDetailPanel';

const INITIAL_FILTERS: TransactionFilters = {
  search: '',
  dateFrom: '',
  dateTo: '',
  minAmount: '',
  maxAmount: '',
  status: '',
  alertType: '',
  page: 0,
  size: 10,
};

export function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [filters, setFilters] = useState<TransactionFilters>(INITIAL_FILTERS);
  const [summary, setSummary] = useState<SummaryCounts | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);

  const [transactions, setTransactions] = useState<PageResponse<TransactionListItem> | null>(null);
  const [tableLoading, setTableLoading] = useState(false);
  const [tableError, setTableError] = useState<string | null>(null);

  const [selectedTxId, setSelectedTxId] = useState<number | null>(null);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    api
      .me()
      .then((profile) => setUser(profile))
      .catch(() => {
        setStoredToken(null);
        setUser(null);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  const loadSummary = useCallback(async () => {
    setSummaryLoading(true);
    try {
      const data = await api.getSummary();
      setSummary(data);
    } catch {
      // Non-blocking
    } finally {
      setSummaryLoading(false);
    }
  }, []);

  const loadTransactions = useCallback(async () => {
    setTableLoading(true);
    setTableError(null);
    try {
      const data = await api.listTransactions(filters);
      setTransactions(data);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        setStoredToken(null);
        setUser(null);
        return;
      }
      setTableError(
        err instanceof ApiClientError
          ? err.message
          : 'Error de conexión con el backend.'
      );
    } finally {
      setTableLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    if (!user) return;
    loadSummary();
  }, [user, loadSummary]);

  useEffect(() => {
    if (!user) return;
    loadTransactions();
  }, [user, loadTransactions]);

  function handleLogout() {
    setStoredToken(null);
    setUser(null);
    setSelectedTxId(null);
    setTransactions(null);
    setSummary(null);
  }

  function handleFiltersChange(patch: Partial<TransactionFilters>) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function handleResetFilters() {
    setFilters(INITIAL_FILTERS);
  }

  function handleSummaryStatusSelect(status: AlertStatus | '') {
    setFilters((prev) => ({
      ...prev,
      status,
      alertType: status ? '' : prev.alertType === 'CON_ALERTA' ? '' : prev.alertType,
      page: 0,
    }));
  }

  function handleSelectAllAlerts() {
    setFilters((prev) => ({
      ...prev,
      status: '',
      alertType: prev.alertType === 'CON_ALERTA' ? '' : 'CON_ALERTA',
      page: 0,
    }));
  }

  function handleReviewSaved(_updated: TransactionDetail) {
    loadSummary();
    loadTransactions();
  }

  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Verificando sesión...
      </div>
    );
  }

  if (!user) {
    return <LoginScreen onSuccess={(profile) => setUser(profile)} />;
  }

  const swaggerUrl = `${(import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')}/swagger-ui.html`;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-white">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <h1 className="text-sm font-semibold leading-tight text-slate-900">
                Revisión de Transacciones
              </h1>
              <p className="hidden text-xs text-slate-500 sm:block">
                Bandeja de alertas y auditoría · Datos sintéticos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={swaggerUrl}
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 sm:inline-flex"
            >
              <BookOpen className="h-3.5 w-3.5" />
              API Docs
            </a>

            <div className="text-right">
              <p className="text-xs font-medium text-slate-900">{user.fullName}</p>
              <p className="text-[11px] text-slate-500">{user.email}</p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Salir</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <SummaryStrip
          summary={summary}
          loading={summaryLoading}
          activeStatus={filters.status}
          activeAlertType={filters.alertType}
          onSelectStatus={handleSummaryStatusSelect}
          onSelectAllAlerts={handleSelectAllAlerts}
        />

        <section aria-label="Bandeja de transacciones" className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800">Bandeja de transacciones</h2>
            <p className="text-xs text-slate-500">
              Haz clic en una fila para abrir la ficha y documentar tu revisión
            </p>
          </div>

          <FilterBar
            filters={filters}
            onChange={handleFiltersChange}
            onReset={handleResetFilters}
          />

          <TransactionTable
            data={transactions}
            loading={tableLoading}
            error={tableError}
            selectedId={selectedTxId}
            onSelect={setSelectedTxId}
            onPageChange={(page) => handleFiltersChange({ page })}
            onRetry={loadTransactions}
            onResetFilters={handleResetFilters}
          />
        </section>
      </main>

      <TransactionDetailPanel
        transactionId={selectedTxId}
        onClose={() => setSelectedTxId(null)}
        onReviewSaved={handleReviewSaved}
      />
    </div>
  );
}
export default App;

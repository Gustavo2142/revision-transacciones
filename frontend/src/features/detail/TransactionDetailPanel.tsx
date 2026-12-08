import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  History,
  Save,
  X,
  AlertCircle,
} from 'lucide-react';
import { api, ApiClientError } from '../../api/client';
import type { AlertStatus, TransactionDetail } from '../../api/types';
import { AlertTypeBadge, StatusBadge } from '../../components/StatusBadge';
import { formatClp, formatDateTime, statusLabel } from '../../utils/format';

interface TransactionDetailPanelProps {
  transactionId: number | null;
  onClose: () => void;
  onReviewSaved: (updated: TransactionDetail) => void;
}

export function TransactionDetailPanel({
  transactionId,
  onClose,
  onReviewSaved,
}: TransactionDetailPanelProps) {
  const [detail, setDetail] = useState<TransactionDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [status, setStatus] = useState<AlertStatus>('PENDIENTE');
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (transactionId == null) {
      setDetail(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    setSaveError(null);
    setSaveSuccess(null);

    api
      .getTransactionDetail(transactionId)
      .then((res) => {
        if (cancelled) return;
        setDetail(res);
        if (res.alert) {
          setStatus(res.alert.status);
          setNote(res.alert.analystNote ?? '');
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(
          err instanceof ApiClientError
            ? err.message
            : 'No fue posible cargar el detalle de la transacción.'
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [transactionId]);

  if (transactionId == null) return null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!detail?.alert) return;

    setSaving(true);
    setSaveError(null);
    setSaveSuccess(null);

    try {
      const updated = await api.reviewAlert(detail.alert.id, status, note);
      setDetail(updated);
      if (updated.alert) {
        setStatus(updated.alert.status);
        setNote(updated.alert.analystNote ?? '');
      }
      setSaveSuccess('Revisión guardada y registrada en el historial.');
      onReviewSaved(updated);
    } catch (err) {
      setSaveError(
        err instanceof ApiClientError
          ? err.message
          : 'Ocurrió un error al guardar la revisión.'
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-slate-900/35 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Ficha de transacción"
    >
      <div className="fixed inset-0 -z-10" onClick={onClose} aria-hidden="true" />

      <aside className="flex h-full w-full flex-col bg-white shadow-2xl lg:max-w-xl lg:border-l lg:border-slate-200">
        {/* Header sticky */}
        <header className="flex items-center justify-between border-b border-slate-200 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Volver a la bandeja"
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="text-xs font-medium">Bandeja</span>
            </button>
            <div>
              <h2 className="text-sm font-semibold text-slate-900">
                {detail ? `Ficha ${detail.externalRef}` : 'Cargando ficha...'}
              </h2>
              {detail && (
                <p className="text-xs text-slate-500 tabular-nums">
                  {formatDateTime(detail.occurredAt)}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ficha"
            className="hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:inline-flex"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-5 sm:px-6">
          {loading && (
            <div className="space-y-4">
              <div className="h-24 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-36 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-40 animate-pulse rounded-xl bg-slate-100" />
            </div>
          )}

          {loadError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
              {loadError}
            </div>
          )}

          {!loading && detail && (
            <div className="space-y-6">
              {/* Monto + Estado */}
              <div className="flex flex-wrap items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div>
                  <p className="text-xs font-medium text-slate-500">Monto de la operación</p>
                  <p className="mt-0.5 text-2xl font-bold text-slate-900 tabular-nums">
                    {formatClp(detail.amountClp)}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">{detail.description}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                  <StatusBadge status={detail.alert?.status ?? null} />
                  <AlertTypeBadge type={detail.alert?.alertType} />
                </div>
              </div>

              {/* Explicación de la alerta */}
              {detail.alert ? (
                <div
                  data-testid="alert-explanation"
                  className="rounded-xl border border-amber-200 bg-amber-50/70 p-4"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-amber-900">
                        Por qué se marcó esta transacción
                      </h3>
                      <p className="mt-1 text-sm text-amber-950">{detail.alert.explanation}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  Esta transacción no activó ninguna regla de alerta.
                </div>
              )}

              {/* Datos de la transacción */}
              <section>
                <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Datos de la transacción
                </h3>
                <dl className="mt-2.5 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-slate-500">Comercio</dt>
                    <dd className="font-medium text-slate-900">{detail.merchantName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Rubro</dt>
                    <dd className="text-slate-800">{detail.merchantCategory}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Cliente</dt>
                    <dd className="font-medium text-slate-900">{detail.customerName}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Cuenta</dt>
                    <dd className="font-mono text-slate-800">{detail.customerAccount}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Canal</dt>
                    <dd className="text-slate-800">{detail.channel}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Moneda</dt>
                    <dd className="text-slate-800">{detail.currency}</dd>
                  </div>
                </dl>
              </section>

              {/* Flujo de revisión */}
              {detail.alert && (
                <section>
                  <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Revisión del analista
                  </h3>
                  <form
                    onSubmit={handleSubmit}
                    className="mt-2.5 space-y-3 rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div>
                      <label
                        htmlFor="review-status"
                        className="block text-xs font-medium text-slate-700"
                      >
                        Estado de la alerta
                      </label>
                      <select
                        id="review-status"
                        value={status}
                        onChange={(e) => setStatus(e.target.value as AlertStatus)}
                        className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      >
                        <option value="PENDIENTE" disabled={detail.alert.status === 'REVISADA'}>
                          Pendiente
                        </option>
                        <option value="EN_REVISION">En revisión</option>
                        <option value="REVISADA">Revisada</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="review-note"
                        className="block text-xs font-medium text-slate-700"
                      >
                        Nota del analista{' '}
                        {status === 'REVISADA' && (
                          <span className="text-rose-600">(obligatoria al cerrar)</span>
                        )}
                      </label>
                      <textarea
                        id="review-note"
                        rows={3}
                        placeholder="Documenta tus hallazgos, validaciones o respaldos solicitados..."
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        className="mt-1 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      />
                    </div>

                    {saveError && (
                      <div
                        role="alert"
                        className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800"
                      >
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600" />
                        <span>{saveError}</span>
                      </div>
                    )}

                    {saveSuccess && (
                      <div
                        role="status"
                        className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{saveSuccess}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Save className="h-4 w-4" />
                      {saving ? 'Guardando revisión...' : 'Guardar revisión'}
                    </button>
                  </form>
                </section>
              )}

              {/* Historial de cambios */}
              {detail.alert && (
                <section data-testid="alert-history-section">
                  <div className="flex items-center gap-1.5">
                    <History className="h-4 w-4 text-slate-500" />
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Historial de cambios ({detail.history.length})
                    </h3>
                  </div>

                  {detail.history.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">Sin cambios registrados aún.</p>
                  ) : (
                    <ol className="mt-2.5 space-y-2.5">
                      {detail.history.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1">
                            <span className="font-semibold text-slate-900">{item.changedBy}</span>
                            <span className="text-slate-500 tabular-nums">
                              {formatDateTime(item.changedAt)}
                            </span>
                          </div>
                          <div className="mt-1 text-slate-700">
                            {item.previousStatus ? (
                              <>
                                <span className="font-medium">
                                  {statusLabel(item.previousStatus)}
                                </span>{' '}
                                →{' '}
                                <span className="font-semibold text-slate-900">
                                  {statusLabel(item.newStatus)}
                                </span>
                              </>
                            ) : (
                              <>
                                Estado inicial:{' '}
                                <span className="font-semibold text-slate-900">
                                  {statusLabel(item.newStatus)}
                                </span>
                              </>
                            )}
                          </div>
                          {item.note && (
                            <p className="mt-1.5 rounded bg-white px-2.5 py-1.5 text-slate-700 ring-1 ring-slate-200/70">
                              {item.note}
                            </p>
                          )}
                        </li>
                      ))}
                    </ol>
                  )}
                </section>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

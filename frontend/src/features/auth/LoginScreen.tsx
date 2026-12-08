import { useEffect, useState, type FormEvent } from 'react';
import { ShieldCheck, AlertCircle, Lock, Mail, Clock } from 'lucide-react';
import { api, ApiClientError, setStoredToken } from '../../api/client';
import type { UserProfile } from '../../api/types';

interface LoginScreenProps {
  onSuccess: (user: UserProfile) => void;
}

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export function LoginScreen({ onSuccess }: LoginScreenProps) {
  const [email, setEmail] = useState('analista@revision.cl');
  const [password, setPassword] = useState('Demo2026!');
  const [loading, setLoading] = useState(false);
  const [wakingServer, setWakingServer] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Precalienta el backend en Render Free apenas se abre la pantalla de login
    fetch(`${API_BASE_URL}/actuator/health`).catch(() => {
      // Silencioso: solo sirve para despertar la instancia
    });
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    setWakingServer(false);

    const slowTimer = window.setTimeout(() => {
      setWakingServer(true);
    }, 4000);

    try {
      const res = await api.login(email, password);
      setStoredToken(res.accessToken);
      onSuccess(res.user);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError(
          'El servidor está iniciando o no respondió a tiempo. Espera unos segundos y vuelve a intentar.'
        );
      }
    } finally {
      window.clearTimeout(slowTimer);
      setWakingServer(false);
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex items-center justify-center gap-2.5 text-slate-900">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-900 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold leading-tight">Revisión de Transacciones</h1>
            <p className="text-xs text-slate-500">Estación de análisis y alertas financieras</p>
          </div>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="rounded-xl border border-slate-200 bg-white px-6 py-8 shadow-sm sm:px-8">
          <div className="mb-6">
            <h2 className="text-base font-semibold text-slate-900">Iniciar sesión</h2>
            <p className="mt-1 text-sm text-slate-600">
              Accede con la cuenta de demostración para revisar alertas con datos sintéticos.
            </p>
          </div>

          <div className="mb-5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">Usuario demo:</span>{' '}
            <span className="font-mono">analista@revision.cl</span> /{' '}
            <span className="font-mono">Demo2026!</span>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                Correo electrónico
              </label>
              <div className="relative mt-1">
                <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                Contraseña
              </label>
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
              </div>
            </div>

            {wakingServer && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs text-blue-800"
              >
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <span>
                  Despertando el servidor de demostración en Render (tras inactividad puede tardar
                  entre 30 y 90 segundos)...
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (wakingServer ? 'Despertando servidor...' : 'Ingresando...') : 'Ingresar a la bandeja'}
            </button>
          </form>
        </div>

        <p className="mt-4 text-center text-xs text-slate-500">
          Entorno de portafolio — todas las transacciones, clientes y comercios son datos sintéticos.
        </p>
      </div>
    </div>
  );
}

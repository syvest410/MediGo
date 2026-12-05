import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { LegalFooter } from '../Legal/LegalFooter';
import {
  ShieldCheck,
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Database,
  CheckCircle2,
} from 'lucide-react';

interface LoginFormProps {
  onNavigate?: (path: string) => void;
  onBack?: () => void;
  isNightShift?: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onNavigate = () => {},
  onBack,
  isNightShift = true,
}) => {
  const { login, isLoading, dbStatus } = useAuth();
  const { language } = useLanguage();
  const isDe = language === 'de';

  const databaseAvailable = dbStatus?.provider === 'supabase' && dbStatus.tablesCreated === true;
  const dataReviewPending = databaseAvailable && dbStatus?.existingDataReviewed === false;
  const databaseReady = databaseAvailable && !dataReviewPending;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError(isDe ? 'Bitte geben Sie E-Mail und Passwort ein.' : 'Please provide both email and password.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error || (isDe ? 'Authentifizierung fehlgeschlagen. Bitte Zugangsdaten prüfen.' : 'Authentication failed. Please check your credentials.'));
      return;
    }

    onNavigate('/');

  };

  return (
    <div className={`min-h-screen flex flex-col justify-between selection:bg-cyan-500 selection:text-white ${
      isNightShift ? 'bg-slate-950 text-slate-100' : 'bg-slate-100 text-slate-900'
    }`}>
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-cyan-900/15 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-emerald-900/15 rounded-full blur-3xl"></div>
      </div>

      <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col justify-center items-center p-4 focus:outline-none">
        <div className="w-full max-w-md relative z-10 space-y-5">
          {onBack && (
            <div className="flex justify-start">
              <button
                onClick={onBack}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold text-slate-300 hover:text-white bg-slate-900/60 border border-slate-800 hover:bg-slate-800 transition min-h-[44px]"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {isDe ? 'Zurück zur Startseite' : 'Back to Home'}
              </button>
            </div>
          )}

          {/* Brand & Badge Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-2 bg-slate-900 border border-slate-800 rounded-full px-3 py-1 text-xs text-cyan-400 shadow-inner">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-semibold uppercase tracking-wider font-mono text-xs">
              MEDIGO PILOT · NOT YET OPERATIONAL
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            <span className="text-red-500">Medi</span>Go
          </h1>
          <p className="text-xs text-slate-300 max-w-xs mx-auto">
            {isDe
              ? 'Vorbereitungsphase für einen geplanten B2B-Pilot in Wiesbaden. Keine Probenaufträge.'
              : 'Pre-launch preparation for a planned B2B pilot in Wiesbaden. No specimen orders.'}
          </p>
        </div>

        {/* Database Status Indicator */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2 flex items-center justify-between text-xs backdrop-blur-sm">
          <div className="flex items-center space-x-2">
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-300 font-medium">{isDe ? 'Datenbank:' : 'Database:'}</span>
            <span
              className={`font-mono text-xs font-bold px-1.5 py-0.5 rounded ${
                databaseReady
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  : dataReviewPending
                    ? 'bg-amber-950 text-amber-300 border border-amber-800'
                    : 'bg-rose-950 text-rose-300 border border-rose-800'
              }`}
            >
              {databaseReady
                ? (isDe ? 'Datenbank verfügbar' : 'Database available')
                : dataReviewPending
                  ? (isDe ? 'Datenprüfung erforderlich' : 'Existing data review required')
                  : (isDe ? 'Datenbank nicht verfügbar' : 'Database unavailable')}
            </span>
          </div>
          <div className="flex items-center space-x-1 text-xs text-slate-300">
            {databaseReady
              ? <CheckCircle2 className="w-3 h-3 text-emerald-400" />
              : <AlertCircle className={`w-3 h-3 ${dataReviewPending ? 'text-amber-400' : 'text-rose-400'}`} />}
            <span>{databaseReady
              ? (isDe ? 'Datenbankprüfung erfolgreich' : 'Database readiness checked')
              : dataReviewPending
                ? (isDe ? 'Anmeldung gesperrt: Betreiberprüfung ausstehend' : 'Sign-in blocked: owner review pending')
                : (isDe ? 'Anmeldung derzeit nicht möglich' : 'Sign-in currently unavailable')}</span>
          </div>
        </div>

        {/* Main Login Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl space-y-5">
          <div className="border-b border-slate-800 pb-3">
            <h2 className="text-lg font-bold text-white flex items-center space-x-2">
              <Lock className="w-4 h-4 text-cyan-400" />
              <span>{isDe ? 'Autorisierte Anmeldung' : 'Verified Personnel Sign In'}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isDe
                ? 'Nur für autorisierte Disponenten, Kuriere, Kliniken und Labore.'
                : 'Only authorized dispatchers, drivers, clinics, and laboratories may enter.'}
            </p>
          </div>

          {error && (
            <div id="login-form-error" role="alert" className="bg-rose-950/80 border border-rose-800 text-rose-200 text-xs p-3 rounded-xl flex items-start space-x-2 animate-fade-in">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-xs font-semibold text-slate-300 block">{isDe ? 'Dienstliche E-Mail-Adresse' : 'Workplace Email Address'}</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  aria-describedby={error ? "login-form-error" : undefined}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isDe ? 'name@beispiel-praxis.de' : 'user@example.org'}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-mono min-h-[44px]"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="text-xs font-semibold text-slate-300 block">{isDe ? 'Passwort' : 'Password'}</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  aria-describedby={error ? "login-form-error" : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all font-mono min-h-[44px]"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isLoading}
              className="w-full py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-lg shadow-cyan-950 transition-all cursor-pointer active:scale-98 min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              {isSubmitting ? (
                <span>{isDe ? 'Prüfe Zugangsdaten...' : 'Verifying Credentials...'}</span>
              ) : (
                <>
                  <span>{isDe ? 'Im System Anmelden' : 'Sign In to System'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Security / Administration Policy Notice */}
        <div className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3.5 text-xs text-slate-300 space-y-1">
          <p className="font-semibold text-slate-200 flex items-center space-x-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{isDe ? 'Strikte Autorisierungsrichtlinie:' : 'Strict Verification Policy:'}</span>
          </p>
          <p>
            {isDe
              ? 'Aus Datenschutzgründen ist eine freie Selbstregistrierung deaktiviert. Nur der Administrator schaltet Kuriere, Kliniken und Labore mit Rahmenvertragsnummer frei.'
              : 'Per compliance rules, public self-registration is restricted. Only the Master Admin may provision Driver, Clinic, and Laboratory accounts with verified Contract Numbers.'}
          </p>
        </div>
        </div>
      </main>

      <LegalFooter onNavigate={onNavigate} isNightShift={isNightShift} />
    </div>
  );
};

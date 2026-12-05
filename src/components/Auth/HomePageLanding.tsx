import React, { useState } from 'react';
import { ArrowRight, Building2, CircleAlert, Lock, MapPin, Moon, Sun } from 'lucide-react';
import { User } from '../../types';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { LegalFooter } from '../Legal/LegalFooter';

interface HomePageLandingProps {
  onLogin: (user: User, viewMode: 'DRIVER_MOBILE' | 'DISPATCH_DASHBOARD' | 'CLIENT_PORTAL' | 'PATIENT_TRACKING') => void;
  onOpenMobileInstall?: () => void;
  isNightShift?: boolean;
  onToggleNightShift?: () => void;
  onNavigate?: (path: string) => void;
}

type SupportedLandingRole = 'ADMIN' | 'DISPATCHER' | 'DRIVER' | 'CLIENT_CLINIC' | 'LAB_STAFF' | 'ORG_STAFF';

export const HomePageLanding: React.FC<HomePageLandingProps> = ({
  onLogin,
  isNightShift = false,
  onToggleNightShift,
  onNavigate = (_path: string) => {},
}) => {
  const { language, toggleLanguage } = useLanguage();
  const isDe = language === 'de';
  const { login } = useAuth();

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleFormLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);
    try {
      const result = await login(emailInput.trim(), passwordInput);
      if (!result.success || !result.user) {
        setLoginError(result.error || (isDe ? 'Anmeldung fehlgeschlagen.' : 'Login failed.'));
        return;
      }

      // The server-issued identity and role are authoritative; never substitute a sample/demo user.
      const user = result.user;
      if (!['ADMIN', 'DISPATCHER', 'DRIVER', 'CLIENT_CLINIC', 'LAB_STAFF', 'ORG_STAFF'].includes(user.role)) {
        await login(emailInput.trim(), ''); // trigger no account fallback; error below is displayed
        setLoginError(isDe ? 'Diese Rolle wird in der aktuellen Pilotansicht noch nicht unterstützt.' : 'This role is not yet supported in the current pilot view.');
        return;
      }

      const role = user.role as SupportedLandingRole;
      const viewMode = role === 'DRIVER'
        ? 'DRIVER_MOBILE'
        : role === 'CLIENT_CLINIC' || role === 'LAB_STAFF' || role === 'ORG_STAFF'
          ? 'CLIENT_PORTAL'
          : 'DISPATCH_DASHBOARD';

      onLogin(user, viewMode);
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : (isDe ? 'Anmeldefehler.' : 'Login error.'));
    } finally {
      setIsLoggingIn(false);
    }
  };

  const shell = isNightShift ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const card = isNightShift ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const muted = isNightShift ? 'text-slate-300' : 'text-slate-600';

  return (
    <div className={`min-h-screen flex flex-col ${shell}`}>
      <header className={`sticky top-0 z-30 border-b backdrop-blur ${isNightShift ? 'bg-slate-950/95 border-slate-800' : 'bg-white/95 border-slate-200'}`}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 min-h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-red-600 text-white font-black flex items-center justify-center">M</div>
            <div>
              <p className="font-black text-xl tracking-tight"><span className="text-red-600">Medi</span>Go</p>
              <p className={`text-[11px] ${muted}`}>{isDe ? 'Geplanter B2B-Pilot · Wiesbaden' : 'Planned B2B pilot · Wiesbaden'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`inline-flex rounded-lg border p-0.5 text-xs ${isNightShift ? 'border-slate-700 bg-slate-900' : 'border-slate-300 bg-slate-100'}`}>
              <button type="button" onClick={() => { if (!isDe) toggleLanguage(); }} aria-pressed={isDe} className={`px-2.5 py-1.5 rounded ${isDe ? 'bg-red-600 text-white' : muted}`}>DE</button>
              <button type="button" onClick={() => { if (isDe) toggleLanguage(); }} aria-pressed={!isDe} className={`px-2.5 py-1.5 rounded ${!isDe ? 'bg-red-600 text-white' : muted}`}>EN</button>
            </div>
            {onToggleNightShift && (
              <button type="button" onClick={onToggleNightShift} className={`rounded-lg border p-2 ${isNightShift ? 'border-slate-700 bg-slate-900' : 'border-slate-300 bg-slate-100'}`} aria-label={isDe ? 'Darstellung umschalten' : 'Toggle appearance'}>
                {isNightShift ? <Sun className="h-4 w-4"/> : <Moon className="h-4 w-4"/>}
              </button>
            )}
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
          <div className="max-w-3xl space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-700/50 bg-amber-950/30 px-3 py-1 text-xs font-semibold text-amber-300">
              <CircleAlert className="h-3.5 w-3.5"/>{isDe ? 'Vorbereitungsphase – noch kein Transportbetrieb' : 'Pre-launch preparation – no transport service yet'}
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              {isDe ? 'Medizinische Logistik. Regional gedacht.' : 'Medical logistics. Planned regionally.'}
              <span className="block text-red-600">{isDe ? 'Pilotvorbereitung in Wiesbaden.' : 'Pilot preparation in Wiesbaden.'}</span>
            </h1>
            <p className={`text-base sm:text-lg leading-7 max-w-2xl ${muted}`}>
              {isDe
                ? 'MediGo entwickelt ein eng begrenztes B2B-Angebot für planbare Kurierfahrten zwischen medizinischen Einrichtungen und Laboren im Raum Wiesbaden. Der Dienst ist noch nicht freigegeben und nimmt derzeit keine Proben oder Transportaufträge an.'
                : 'MediGo is developing a limited B2B courier pilot for planned routes between healthcare facilities and laboratories around Wiesbaden. The service is not yet approved and is not currently accepting specimens or transport orders.'}
            </p>
          </div>

          <div className={`grid gap-4 md:grid-cols-2 `}>
            <section className={`rounded-2xl border p-5 space-y-3 ${card}`}>
              <div className="flex items-center gap-2"><MapPin className="h-5 w-5 text-red-500"/><h2 className="font-bold">{isDe ? 'Geplanter Ausgangspunkt' : 'Planned starting point'}</h2></div>
              <p className="font-semibold">Wiesbaden, Hessen</p>
              <p className={`text-sm leading-6 ${muted}`}>
                {isDe
                  ? 'Wiesbaden ist der geplante Pilotstandort, keine veröffentlichte Geschäftsanschrift. Zunächst soll nur eine kleine regionale B2B-Strecke geprüft werden.'
                  : 'Wiesbaden is the planned pilot base, not a published business address. The first step is to validate one small regional B2B route.'}
              </p>
            </section>
            <section className={`rounded-2xl border p-5 space-y-3 ${card}`}>
              <div className="flex items-center gap-2"><Building2 className="h-5 w-5 text-red-500"/><h2 className="font-bold">{isDe ? 'Was gerade geprüft wird' : 'What is being validated'}</h2></div>
              <ul className={`list-disc list-inside text-sm space-y-1.5 ${muted}`}>
                <li>{isDe ? 'Bedarf und wiederkehrende Routen mit Laboren' : 'Demand and recurring routes with laboratories'}</li>
                <li>{isDe ? 'Kalkulation, Fahrzeug und Versicherung' : 'Pricing, vehicle and insurance'}</li>
                <li>{isDe ? 'Transportverfahren, Nachweise und Datenschutz' : 'Transport procedures, evidence and data protection'}</li>
              </ul>
            </section>
          </div>

          <section className="rounded-2xl border border-amber-700/60 bg-amber-950/25 p-5 space-y-2">
            <h2 className="font-bold text-amber-200">{isDe ? 'Noch keine Probenannahme' : 'No specimen acceptance yet'}</h2>
            <p className="text-sm leading-6 text-amber-100/85">
              {isDe
                ? 'MediGo behauptet derzeit weder eine ADR-/P650-Freigabe noch validierte Temperaturüberwachung, eine aktive Fahrzeugflotte, erreichbare Disposition oder abgeschlossene Datenschutz- und Versicherungsverträge. Bitte keine medizinischen oder personenbezogenen Daten über diese Website übermitteln.'
                : 'MediGo does not currently claim ADR/P650 readiness, validated temperature monitoring, an active vehicle fleet, live dispatch, or completed privacy and insurance agreements. Do not submit medical or personal data through this website.'}
            </p>
          </section>

          <section className={`max-w-xl rounded-2xl border p-6 space-y-4 ${card}`}>
            <div>
              <h2 className="font-bold text-lg flex items-center gap-2"><Lock className="h-4 w-4 text-red-500"/>{isDe ? 'Mitarbeiter-Anmeldung' : 'Staff sign-in'}</h2>
              <p className={`text-xs mt-1 ${muted}`}>{isDe ? 'Nur für bereits eingerichtete Benutzerkonten. Die Berechtigung wird serverseitig geprüft.' : 'For already provisioned accounts only. Authorization is checked by the server.'}</p>
            </div>
            {loginError && <p role="alert" className="rounded-lg border border-red-800 bg-red-950/50 p-3 text-xs text-red-200">{loginError}</p>}
            <form onSubmit={handleFormLogin} className="space-y-3">
              <label className="block space-y-1 text-xs font-semibold">
                <span>{isDe ? 'E-Mail' : 'Email'}</span>
                <input type="email" autoComplete="username" required value={emailInput} onChange={event => setEmailInput(event.target.value)} className={`w-full rounded-lg border p-3 text-sm ${isNightShift ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}/>
              </label>
              <label className="block space-y-1 text-xs font-semibold">
                <span>{isDe ? 'Passwort' : 'Password'}</span>
                <input type="password" autoComplete="current-password" required value={passwordInput} onChange={event => setPasswordInput(event.target.value)} className={`w-full rounded-lg border p-3 text-sm ${isNightShift ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}/>
              </label>
              <button type="submit" disabled={isLoggingIn} className="w-full min-h-[44px] rounded-xl bg-red-600 hover:bg-red-500 disabled:opacity-50 px-4 py-3 text-sm font-bold text-white flex items-center justify-center gap-2">
                <span>{isLoggingIn ? (isDe ? 'Anmeldung läuft…' : 'Signing in…') : (isDe ? 'Sicher anmelden' : 'Sign in securely')}</span><ArrowRight className="h-4 w-4"/>
              </button>
            </form>
          </section>
        </section>
      </main>
      <LegalFooter onNavigate={onNavigate} isNightShift={isNightShift}/>
    </div>
  );
};

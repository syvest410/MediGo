import React from 'react';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { LegalFooter } from './Legal/LegalFooter';

interface NotFoundViewProps {
  onNavigate: (path: string) => void;
  isNightShift?: boolean;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ onNavigate, isNightShift = false }) => {
  return (
    <div className={`min-h-screen flex flex-col justify-between transition-colors ${
      isNightShift ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      <main id="main-content" tabIndex={-1} className="flex-1 flex flex-col items-center justify-center p-6 text-center focus:outline-none">
        <div className="max-w-md w-full space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500">
            <AlertCircle className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-extrabold tracking-tight">404 • Seite nicht gefunden</h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Die von Ihnen aufgerufene Seite existiert nicht oder wurde verschoben.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={() => onNavigate('/')}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Zurück zur Startseite
            </button>
          </div>
        </div>
      </main>

      <LegalFooter onNavigate={onNavigate} isNightShift={isNightShift} />
    </div>
  );
};

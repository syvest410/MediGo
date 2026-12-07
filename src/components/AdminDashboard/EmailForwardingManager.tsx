import React from 'react';
import { Mail, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface EmailForwardingManagerProps {
  isNightShift?: boolean;
}

export const EmailForwardingManager: React.FC<EmailForwardingManagerProps> = ({ isNightShift = false }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';

  return (
    <section className={`rounded-2xl border p-5 sm:p-6 space-y-3 ${isNightShift ? 'bg-slate-900 border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-900'}`}>
      <div className="flex items-center gap-3">
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-amber-500">
          <Mail className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-bold text-base">{isDe ? 'E-Mail-Benachrichtigungen' : 'Email notifications'}</h2>
          <p className="text-xs text-amber-600">{isDe ? 'Nicht konfiguriert' : 'Not configured'}</p>
        </div>
      </div>
      <div className="flex gap-2 text-sm leading-6">
        <AlertCircle className="h-4 w-4 mt-1 shrink-0 text-amber-500" />
        <p>
          {isDe
            ? 'MediGo versendet derzeit keine E-Mails. Es gibt keinen verbundenen Mail-Anbieter und keine verifizierten Zustellprotokolle. Testversand und automatische Weiterleitung bleiben deaktiviert.'
            : 'MediGo does not currently send emails. No mail provider is connected and there are no verified delivery records. Test sends and automatic forwarding remain disabled.'}
        </p>
      </div>
    </section>
  );
};

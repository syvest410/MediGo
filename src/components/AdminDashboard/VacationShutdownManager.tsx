import React from 'react';
import { CalendarOff, UserRound, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const VacationShutdownManager: React.FC = () => {
  const { language } = useLanguage();
  const isDe = language === 'de';

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3 text-slate-100">
      <div className="flex items-center gap-3">
        <div className="rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-300"><CalendarOff className="h-5 w-5"/></div>
        <div>
          <h2 className="font-bold text-base">{isDe ? 'Abwesenheit und Betriebspause' : 'Absence and service pause'}</h2>
          <p className="text-xs text-slate-400">{isDe ? 'Solo-Betrieb ohne Vertretung' : 'Solo operation with no cover partner'}</p>
        </div>
      </div>
      <div className="rounded-xl border border-amber-700/60 bg-amber-950/25 p-4 space-y-2">
        <p className="flex items-center gap-2 font-semibold text-amber-200"><UserRound className="h-4 w-4"/>{isDe ? 'Keine Vertretung hinterlegt' : 'No substitute courier configured'}</p>
        <p className="text-sm leading-6 text-amber-100/85">
          {isDe
            ? 'Bei Urlaub, Krankheit, Fahrzeugausfall oder fehlender Kapazität wird der Dienst geschlossen bzw. es werden keine neuen Aufträge angenommen. Es erfolgt keine automatische Weiterleitung an einen angenommenen Partner.'
            : 'During leave, illness, vehicle failure or capacity constraints, the service is paused and no new jobs are accepted. Orders are not automatically redirected to an assumed partner.'}
        </p>
      </div>
      <p className="flex gap-2 text-xs leading-5 text-slate-400"><AlertCircle className="h-4 w-4 mt-0.5 shrink-0"/>{isDe ? 'Ein Ersatzdienst darf erst nach Identitäts-, Qualifikations-, Versicherungs-, Datenschutz- und Vertragsprüfung aktiviert werden.' : 'Any replacement service must be verified for identity, competence, insurance, privacy and contractual terms before it can be enabled.'}</p>
    </section>
  );
};

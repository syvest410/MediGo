import React from 'react';
import { AlertCircle, UserRound } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const OperationalModeSelector: React.FC = () => {
  const { language } = useLanguage();
  const isDe = language === 'de';

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3 text-slate-100">
      <div className="flex items-center gap-3">
        <div className="rounded-xl border border-slate-700 bg-slate-950 p-3 text-emerald-400"><UserRound className="h-5 w-5"/></div>
        <div>
          <h2 className="font-bold text-base">{isDe ? 'Betriebsmodell' : 'Operating model'}</h2>
          <p className="text-xs text-slate-400">{isDe ? 'Geplanter Ein-Personen-Pilot in Wiesbaden' : 'Planned one-person pilot in Wiesbaden'}</p>
        </div>
      </div>
      <div className="rounded-xl border border-amber-700/60 bg-amber-950/25 p-4 flex gap-2">
        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-300"/>
        <p className="text-sm leading-6 text-amber-100/85">
          {isDe
            ? 'Der Start ist ausschließlich als Solo-Betrieb geplant. Es gibt keine aktive Fahrzeugflotte, keine bestätigten Fahrer und keine freigegebenen Subunternehmer. Ein Flotten- oder Delegationsmodus kann erst nach separater Prüfung von Personal, Verträgen, Versicherung und Berechtigungen eingerichtet werden.'
            : 'The initial scope is a solo operation only. There is no active vehicle fleet, confirmed driver roster or approved subcontractor. A fleet or delegation mode can be configured only after separate review of staff, contracts, insurance and authorisations.'}
        </p>
      </div>
    </section>
  );
};

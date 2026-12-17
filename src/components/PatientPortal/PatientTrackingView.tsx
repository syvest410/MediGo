import React from 'react';
import { AlertCircle, Lock, MapPin } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { LegalFooter } from '../Legal/LegalFooter';

interface PatientTrackingViewProps {
  onNavigate?: (path: string) => void;
  isNightShift?: boolean;
  onBack?: () => void;
}

export const PatientTrackingView: React.FC<PatientTrackingViewProps> = ({ onNavigate = () => {}, isNightShift = true, onBack }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';
  const shell = isNightShift ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const panel = isNightShift ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const muted = isNightShift ? 'text-slate-300' : 'text-slate-600';

  return (
    <div className={`min-h-screen flex flex-col ${shell}`}>
      <main id="main-content" tabIndex={-1} className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-5 focus:outline-none">
        {onBack && <button onClick={onBack} className={`rounded-lg border px-4 py-2.5 text-sm font-semibold min-h-[44px] ${panel}`}>{isDe ? 'Zurück' : 'Back'}</button>}
        <header className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-amber-400"><Lock className="h-4 w-4"/>{isDe ? 'Noch nicht verfügbar' : 'Not available yet'}</div>
          <h1 className="text-3xl font-extrabold">{isDe ? 'Sendungsverfolgung' : 'Shipment tracking'}</h1>
          <p className={`text-sm leading-6 ${muted}`}>{isDe ? 'Der geplante B2B-Pilot in Wiesbaden befindet sich noch in Vorbereitung.' : 'The planned Wiesbaden B2B pilot is still in preparation.'}</p>
        </header>

        <section className="rounded-2xl border border-amber-700/60 bg-amber-950/25 p-5 space-y-3">
          <div className="flex items-center gap-2 font-bold text-amber-200"><AlertCircle className="h-5 w-5"/>{isDe ? 'Es gibt noch keine Live-Sendungen' : 'There are no live shipments yet'}</div>
          <p className="text-sm leading-6 text-amber-100/85">
            {isDe
              ? 'MediGo nimmt derzeit keine Proben oder Transportaufträge an. Die öffentliche Sendungsverfolgung ist gesperrt. Es werden keine Beispiel-Trackingnummern, Patientendaten oder Temperaturangaben als echte Beförderungsinformationen dargestellt.'
              : 'MediGo is not currently accepting specimens or transport orders. Public tracking is disabled. No sample tracking numbers, patient details or temperature values are presented as real transport information.'}
          </p>
        </section>

        <section className={`rounded-2xl border p-5 flex items-start gap-3 ${panel}`}>
          <div className="rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-300"><MapPin className="h-5 w-5"/></div>
          <div className="space-y-1">
            <h2 className="font-bold text-sm">{isDe ? 'Geplanter Standort' : 'Planned starting area'}</h2>
            <p className="text-sm text-slate-400">Wiesbaden, Hessen</p>
            <p className={`text-xs leading-5 ${muted}`}>{isDe ? 'Geplante Pilotregion, keine veröffentlichte Geschäftsanschrift und kein aktives Servicegebiet.' : 'Planned pilot base, not a published business address or an active service area.'}</p>
          </div>
        </section>

        <p className={`text-xs leading-5 ${muted}`}>{isDe ? 'Bitte keine Patientennamen, Diagnosen, Probenkennungen oder sonstigen Gesundheitsdaten über diese Website übermitteln.' : 'Do not submit patient names, diagnoses, specimen identifiers or other health data through this website.'}</p>
      </main>
      <LegalFooter onNavigate={onNavigate} isNightShift={isNightShift}/>
    </div>
  );
};

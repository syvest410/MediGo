import React from 'react';
import { Building2, ClipboardList, FileText, ShieldAlert } from 'lucide-react';
import { Order } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface ClientPortalProps {
  orders: Order[];
  onCreateOrder: (newOrder: any) => void;
}

export const ClientPortal: React.FC<ClientPortalProps> = ({ orders: _orders, onCreateOrder: _onCreateOrder }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';

  const cardClass = 'rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3';

  return (
    <div className="space-y-5 text-slate-100">
      <section className="rounded-2xl border border-amber-700/60 bg-amber-950/30 p-5 flex gap-3">
        <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5 text-amber-400"/>
        <div className="space-y-1">
          <h1 className="font-bold text-base text-amber-200">
            {isDe ? 'MediGo befindet sich in der Pilotvorbereitung' : 'MediGo is preparing its pilot'}
          </h1>
          <p className="text-sm leading-6 text-amber-100/80">
            {isDe
              ? 'Der B2B-Kurierbetrieb in Wiesbaden nimmt derzeit keine echten Probenaufträge an. Die operative Freigabe, Versicherungen, Transportverfahren, Temperatur-Nachweise und Datenschutzvereinbarungen sind noch nicht abgeschlossen.'
              : 'The Wiesbaden B2B courier service is not currently accepting real specimen orders. Operational approval, insurance, transport procedures, temperature evidence and data-processing agreements are not yet complete.'}
          </p>
        </div>
      </section>

      <section className={cardClass}>
        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-slate-700 bg-slate-950 p-3 text-emerald-400"><Building2 className="h-5 w-5"/></div>
          <div>
            <h2 className="font-bold text-sm">{isDe ? 'Geplanter Pilotstandort' : 'Planned pilot base'}</h2>
            <p className="text-xs text-slate-400">Wiesbaden, Hessen · {isDe ? 'geplanter Ausgangspunkt' : 'planned starting point'}</p>
          </div>
        </div>
        <p className="text-xs leading-5 text-slate-400">
          {isDe
            ? 'Ein begrenzter regionaler B2B-Pilot soll erst nach Vereinbarung mit einem Labor oder einer medizinischen Einrichtung starten. Der Standort ist keine veröffentlichte Geschäftsanschrift.'
            : 'A limited regional B2B pilot is planned only after an agreement with a laboratory or healthcare facility. This is not a published business address.'}
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className={cardClass}>
          <div className="flex items-center gap-2"><ClipboardList className="h-4 w-4 text-slate-400"/><h2 className="font-bold text-sm">{isDe ? 'Transportaufträge' : 'Shipment orders'}</h2></div>
          <p className="text-xs leading-5 text-slate-400">
            {isDe
              ? 'Die Auftragserstellung und Sendungsverfolgung bleiben während der Pilotvorbereitung gesperrt. Es werden hier keine Testaufträge als echte Sendungen angezeigt.'
              : 'Order creation and shipment tracking remain locked during pilot preparation. Test records are not presented here as real shipments.'}
          </p>
          <span className="inline-flex w-fit rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-400">
            {isDe ? 'Noch nicht verfügbar' : 'Not available yet'}
          </span>
        </section>

        <section className={cardClass}>
          <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-slate-400"/><h2 className="font-bold text-sm">{isDe ? 'Verträge und Abrechnung' : 'Contracts and billing'}</h2></div>
          <p className="text-xs leading-5 text-slate-400">
            {isDe
              ? 'Es sind keine aktiven Kundenverträge oder verbindlichen Tarife hinterlegt. Individuelle Pilotpreise werden erst nach Prüfung der Strecke, Arbeitszeit, Temperaturanforderung und Verantwortlichkeiten angeboten.'
              : 'No active customer contracts or binding rates are configured. Pilot pricing will be quoted only after reviewing the route, working time, temperature requirements and custody responsibilities.'}
          </p>
          <span className="inline-flex w-fit rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] text-slate-400">
            {isDe ? 'Keine aktiven Verträge' : 'No active contracts'}
          </span>
        </section>
      </div>

      <p className="text-[11px] text-slate-500">
        {isDe
          ? 'Bitte keine Patientennamen, Diagnosen, Probenkennungen oder sonstigen Gesundheitsdaten in dieser Pilotansicht eingeben.'
          : 'Do not enter patient names, diagnoses, specimen identifiers or other health data in this pilot view.'}
      </p>
    </div>
  );
};

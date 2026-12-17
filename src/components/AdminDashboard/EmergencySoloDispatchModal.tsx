import React from 'react';
import { useAccessibleModal } from '../../lib/useAccessibleModal';
import { AlertCircle, ShieldAlert, X } from 'lucide-react';
import { Order } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface EmergencySoloDispatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  driverGpsCoords?: { lat: number; lng: number };
  onSuccessDelegated?: (updatedOrder: Order) => void;
}

export const EmergencySoloDispatchModal: React.FC<EmergencySoloDispatchModalProps> = ({ isOpen, onClose, order: _order }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';
  const { dialogRef } = useAccessibleModal({ isOpen, onClose });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="solo-dispatch-title">
      <section ref={dialogRef} tabIndex={-1} className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-6 text-slate-100 shadow-2xl space-y-4">
        <header className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2 text-amber-300">
            <ShieldAlert className="h-5 w-5"/>
            <h2 id="solo-dispatch-title" className="font-bold text-base">{isDe ? 'Notfallvertretung nicht verfügbar' : 'Emergency subcontractor cover unavailable'}</h2>
          </div>
          <button onClick={onClose} aria-label={isDe ? 'Schließen' : 'Close'} className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"><X className="h-5 w-5"/></button>
        </header>

        <div className="rounded-xl border border-amber-700/60 bg-amber-950/30 p-4 space-y-2">
          <p className="flex items-center gap-2 text-sm font-bold text-amber-200"><AlertCircle className="h-4 w-4"/>{isDe ? 'Keine Partnerdelegation konfiguriert' : 'No partner delegation is configured'}</p>
          <p className="text-sm leading-6 text-amber-100/85">
            {isDe
              ? 'Für den geplanten Ein-Personen-Betrieb ist derzeit kein verifizierter, vertraglich gebundener und versicherter Ersatzkurier hinterlegt. MediGo verschickt daher keine SMS, E-Mail, GPS-Position oder Sendungsdaten an vermeintliche Subunternehmer.'
              : 'No verified, contractually appointed and insured substitute carrier is configured for the planned one-person operation. MediGo therefore does not send SMS, email, GPS coordinates or shipment details to any purported subcontractor.'}
          </p>
        </div>

        <p className="text-xs leading-5 text-slate-400">
          {isDe
            ? 'Vor jeder späteren Vertretung müssen Identität, Qualifikation, Versicherung, Datenschutz, Gefahrgut-/Verpackungszuständigkeit, Übergabeprozess und schriftliche Genehmigung geprüft sein. Bei Ausfall wird kein Transport angenommen oder fortgesetzt, wenn keine freigegebene Lösung besteht.'
            : 'Any future cover partner must be verified for identity, competence, insurance, privacy, dangerous-goods/packaging responsibilities, handover procedures and written approval. If there is no approved fallback, a shipment must not be accepted or continued.'}
        </p>

        <div className="flex justify-end">
          <button onClick={onClose} className="rounded-xl bg-slate-700 hover:bg-slate-600 px-4 py-2.5 text-sm font-semibold text-white min-h-[44px]">{isDe ? 'Schließen' : 'Close'}</button>
        </div>
      </section>
    </div>
  );
};

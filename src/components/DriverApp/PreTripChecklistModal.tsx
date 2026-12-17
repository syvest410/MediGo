import React from 'react';
import { AlertCircle, Lock, ShieldAlert, X } from 'lucide-react';
import { useAccessibleModal } from '../../lib/useAccessibleModal';
import { Order, PreTripCheck } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface PreTripChecklistModalProps {
  order: Order;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (preTripData: Partial<PreTripCheck>) => void;
}

export const PreTripChecklistModal: React.FC<PreTripChecklistModalProps> = ({ order: _order, isOpen, onClose, onSubmit: _onSubmit }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';
  const { dialogRef } = useAccessibleModal({ isOpen, onClose });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="pretrip-disabled-title">
      <section ref={dialogRef} tabIndex={-1} className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-6 text-slate-100 shadow-2xl space-y-4">
        <header className="flex items-start justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <h2 id="pretrip-disabled-title" className="font-bold text-base flex items-center gap-2"><Lock className="h-4 w-4 text-amber-300"/>{isDe ? 'Abfahrtskontrolle nicht freigegeben' : 'Pre-trip checks are not enabled'}</h2>
            <p className="mt-1 text-xs text-slate-400">{isDe ? 'Pilotvorbereitung – keine echte Sendung' : 'Pilot preparation – no real shipment'}</p>
          </div>
          <button onClick={onClose} aria-label={isDe ? 'Schließen' : 'Close'} className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"><X className="h-5 w-5"/></button>
        </header>

        <div className="rounded-xl border border-amber-700/60 bg-amber-950/30 p-4 space-y-2">
          <p className="flex items-center gap-2 font-semibold text-amber-200"><AlertCircle className="h-4 w-4"/>{isDe ? 'Keine P650- oder Gerätekontrolle wird hier bestätigt' : 'No P650 or equipment check is confirmed here'}</p>
          <p className="text-sm leading-6 text-amber-100/85">
            {isDe
              ? 'Die bisherige Oberfläche konnte Häkchen, frei eingegebene Temperaturwerte und eine Muster-Unterschrift erzeugen. Das ist kein Beleg für Verpackungsprüfung, Klassifizierung, Kalibrierung oder Fahrerunterweisung. Diese Eingaben sind deshalb deaktiviert.'
              : 'The previous screen could create checkmarks, manually entered temperatures and a sample signature. That is not evidence of packaging inspection, classification, calibration or driver training. Those inputs are therefore disabled.'}
          </p>
        </div>

        <div className="space-y-2 text-xs text-slate-400">
          <p className="flex items-center gap-2 font-semibold text-slate-200"><ShieldAlert className="h-4 w-4"/>{isDe ? 'Vor einer echten Nutzung erforderlich' : 'Required before real use'}</p>
          <ul className="list-disc list-inside space-y-1.5 leading-5">
            <li>{isDe ? 'Konkrete Sendung und anwendbare Verpackungsvorschrift prüfen.' : 'Verify the actual consignment and applicable packing instruction.'}</li>
            <li>{isDe ? 'Verpackungsmaterial, Ausrüstung, Logger und Kalibrierung verifizieren.' : 'Verify packaging materials, equipment, logger and calibration.'}</li>
            <li>{isDe ? 'Reale verantwortliche Person, Unterweisung und Prüfnachweis dokumentieren.' : 'Record the actual responsible person, training and inspection evidence.'}</li>
            <li>{isDe ? 'Signatur- und Übergabeprozess unabhängig testen.' : 'Independently test the signature and handover process.'}</li>
          </ul>
        </div>
        <div className="flex justify-end"><button onClick={onClose} className="rounded-xl bg-slate-700 hover:bg-slate-600 px-4 py-2.5 text-sm font-semibold text-white min-h-[44px]">{isDe ? 'Schließen' : 'Close'}</button></div>
      </section>
    </div>
  );
};

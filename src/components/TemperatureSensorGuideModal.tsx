import React from 'react';
import { useAccessibleModal } from '../lib/useAccessibleModal';
import { AlertCircle, Thermometer, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface TemperatureSensorGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TemperatureSensorGuideModal: React.FC<TemperatureSensorGuideModalProps> = ({ isOpen, onClose }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';
  const { dialogRef } = useAccessibleModal({ isOpen, onClose });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="temp-sensor-title">
      <section ref={dialogRef} tabIndex={-1} className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-900 p-5 sm:p-6 text-slate-100 shadow-2xl space-y-4">
        <header className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl border border-amber-700/50 bg-amber-950/40 p-3 text-amber-300"><Thermometer className="h-5 w-5"/></div>
            <div>
              <h2 id="temp-sensor-title" className="font-bold text-base">{isDe ? 'Temperaturüberwachung – noch nicht verfügbar' : 'Temperature monitoring – not available yet'}</h2>
              <p className="mt-1 text-xs text-slate-400">{isDe ? 'Geplante Funktion, keine validierte Sensorintegration' : 'Planned capability, not a validated sensor integration'}</p>
            </div>
          </div>
          <button onClick={onClose} aria-label={isDe ? 'Schließen' : 'Close'} className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"><X className="h-5 w-5"/></button>
        </header>

        <div className="rounded-xl border border-amber-700/60 bg-amber-950/30 p-4 space-y-2">
          <p className="flex items-center gap-2 font-bold text-amber-200"><AlertCircle className="h-4 w-4"/>{isDe ? 'Keine Echtzeit-Temperaturdaten' : 'No live temperature data'}</p>
          <p className="text-sm leading-6 text-amber-100/85">
            {isDe
              ? 'Die aktuelle MediGo-Version ist nicht mit einem authentifizierten Temperaturdatenlogger verbunden. Es gibt keine nachgewiesene Kalibrierung, kontinuierliche Aufzeichnung, Alarmzustellung oder validierte Temperaturkette. Angezeigte Beispielwerte sind kein Transportnachweis.'
              : 'The current MediGo version is not connected to an authenticated temperature logger. Calibration, continuous recording, alert delivery and a validated temperature chain have not been demonstrated. Any example values are not proof of transport conditions.'}
          </p>
        </div>

        <div className="space-y-2 text-sm text-slate-300">
          <h3 className="font-semibold text-white">{isDe ? 'Vor einer späteren Nutzung erforderlich' : 'Required before future use'}</h3>
          <ul className="list-disc list-inside space-y-1.5 leading-6">
            <li>{isDe ? 'Geeigneten Datenlogger und eindeutige Geräteidentität auswählen.' : 'Select a suitable logger with a unique device identity.'}</li>
            <li>{isDe ? 'Kalibrierung, Messintervall, Genauigkeit und Toleranzen dokumentieren.' : 'Document calibration, sampling interval, accuracy and tolerances.'}</li>
            <li>{isDe ? 'Messwerte kryptografisch oder über eine vertrauenswürdige Geräteanbindung authentifizieren.' : 'Authenticate measurements cryptographically or through a trusted device connection.'}</li>
            <li>{isDe ? 'Alarmwege, Verantwortlichkeiten, Ausfallverfahren und Nachweise praktisch testen.' : 'Test alert delivery, responsibilities, failure procedures and evidence.'}</li>
            <li>{isDe ? 'Kundenanforderungen und tatsächliche Transportbedingungen vorab festlegen.' : 'Agree customer requirements and actual transport conditions in advance.'}</li>
          </ul>
        </div>

        <div className="flex justify-end">
          <button onClick={onClose} className="rounded-xl bg-slate-700 hover:bg-slate-600 px-4 py-2.5 text-sm font-semibold text-white min-h-[44px]">{isDe ? 'Schließen' : 'Close'}</button>
        </div>
      </section>
    </div>
  );
};

import React from 'react';
import { AlertCircle, Thermometer, ShieldAlert } from 'lucide-react';
import { Order } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface TemperatureAlertsPanelProps {
  orders: Order[];
}

export const TemperatureAlertsPanel: React.FC<TemperatureAlertsPanelProps> = ({ orders: _orders }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';

  return (
    <section className="rounded-2xl border border-amber-700/60 bg-amber-950/25 p-5 space-y-3 text-slate-100">
      <div className="flex items-center gap-3">
        <div className="rounded-xl border border-amber-700/50 bg-amber-950/50 p-3 text-amber-300"><Thermometer className="h-5 w-5"/></div>
        <div>
          <h2 className="font-bold text-base">{isDe ? 'Temperaturüberwachung' : 'Temperature monitoring'}</h2>
          <p className="text-xs text-amber-300">{isDe ? 'Nicht verfügbar – keine validierte Sensorintegration' : 'Unavailable – no validated sensor integration'}</p>
        </div>
      </div>
      <p className="text-sm leading-6 text-amber-100/85">
        {isDe
          ? 'MediGo ist derzeit nicht mit einem authentifizierten Temperaturdatenlogger verbunden. Messwerte, Kalibrierung, Messintervalle, Alarmzustellung, Ausfallverfahren und Temperaturgrenzen sind nicht validiert. Dieser Bereich zeigt deshalb keine Temperatur- oder Kühlkettenfreigabe.'
          : 'MediGo is not currently connected to an authenticated temperature logger. Measurements, calibration, sampling intervals, alert delivery, failure procedures and temperature limits have not been validated. This panel therefore does not display a temperature or cold-chain clearance.'}
      </p>
      <div className="flex gap-2 text-xs leading-5 text-slate-400">
        <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0 text-amber-400"/>
        <span>{isDe ? 'Vor Nutzung erforderlich: geeigneter Logger, eindeutige Geräteidentität, dokumentierte Kalibrierung, sichere Datenübertragung und getestete Alarmwege.' : 'Required before use: suitable logger, unique device identity, documented calibration, secure data transfer and tested alert delivery.'}</span>
      </div>
      <p className="flex items-center gap-2 text-[11px] text-slate-500"><AlertCircle className="h-3.5 w-3.5"/>{isDe ? 'Keine echte Sendung, kein Sensornachweis und keine Temperaturgarantie.' : 'No real shipment, sensor evidence or temperature guarantee.'}</p>
    </section>
  );
};

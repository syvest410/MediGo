import React from 'react';
import { AlertCircle, MapPin, Navigation, ShieldAlert } from 'lucide-react';
import { Order } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface LiveTrackingMapProps {
  orders: Order[];
  selectedOrder: Order | null;
  onSelectOrder: (order: Order) => void;
}

export const LiveTrackingMap: React.FC<LiveTrackingMapProps> = ({ orders: _orders, selectedOrder: _selectedOrder, onSelectOrder: _onSelectOrder }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';

  return (
    <section className="rounded-2xl border border-amber-700/60 bg-amber-950/25 p-5 space-y-3 text-slate-100">
      <div className="flex items-center gap-3">
        <div className="rounded-xl border border-amber-700/50 bg-amber-950/50 p-3 text-amber-300"><MapPin className="h-5 w-5"/></div>
        <div>
          <h2 className="font-bold text-base">{isDe ? 'GPS-Routen- und Fahrzeugübersicht' : 'GPS route and vehicle view'}</h2>
          <p className="text-xs text-amber-300">{isDe ? 'Nicht verfügbar – keine Live-Fahrzeuge oder authentifizierten Standortdaten' : 'Unavailable – no live vehicles or authenticated location data'}</p>
        </div>
      </div>

      <p className="text-sm leading-6 text-amber-100/85">
        {isDe
          ? 'MediGo betreibt derzeit keine freigegebene Kurierflotte und empfängt keine authentifizierten GPS-Daten von Fahrzeugen oder Geräten. Es werden daher keine Kartenpositionen, Routen, Kennzeichen oder Live-Fahrzeugbewegungen simuliert.'
          : 'MediGo has no approved courier fleet and does not receive authenticated GPS data from vehicles or devices. No map positions, routes, vehicle registrations or live vehicle movements are simulated here.'}
      </p>

      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 flex gap-3">
        <Navigation className="h-4 w-4 mt-0.5 shrink-0 text-slate-400"/>
        <div>
          <p className="text-sm font-semibold text-white">Wiesbaden, Hessen</p>
          <p className="mt-1 text-xs leading-5 text-slate-400">
            {isDe
              ? 'Geplanter Pilotstandort – keine bestätigte Route und keine veröffentlichte Geschäftsanschrift.'
              : 'Planned pilot base – no confirmed route and not a published business address.'}
          </p>
        </div>
      </div>

      <div className="flex items-start gap-2 text-xs leading-5 text-slate-400">
        <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0 text-amber-400"/>
        <span>
          {isDe
            ? 'Vor einer späteren Live-Karte sind Geräteidentität, Standortberechtigung, Genauigkeit, Zeitstempel, Datenübertragung und Aufbewahrung zu validieren.'
            : 'Before any future live map, device identity, location permission, accuracy, timestamps, data transfer and retention must be validated.'}
        </span>
      </div>
      <p className="flex items-center gap-2 text-[11px] text-slate-500"><AlertCircle className="h-3.5 w-3.5"/>{isDe ? 'Keine Live-Ortung oder Flottenverfügbarkeit zugesagt.' : 'No live tracking or fleet availability is promised.'}</p>
    </section>
  );
};

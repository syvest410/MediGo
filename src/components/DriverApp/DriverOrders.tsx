import React from 'react';
import { AlertCircle, Lock, Truck } from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface DriverOrdersProps {
  orders: Order[];
  onTransitionOrder: (orderId: string, targetStatus: OrderStatus, context?: any) => void;
  onClaimOrder?: (orderId: string) => void;
  isOffline: boolean;
}

export const DriverOrders: React.FC<DriverOrdersProps> = ({ orders: _orders, onTransitionOrder: _onTransitionOrder, onClaimOrder: _onClaimOrder, isOffline: _isOffline }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 text-slate-100">
      <header className="flex items-center gap-3 border-b border-slate-800 pb-4">
        <div className="rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-300"><Truck className="h-5 w-5"/></div>
        <div>
          <h2 className="font-bold text-base">{isDe ? 'Kurier-Ansicht' : 'Courier view'}</h2>
          <p className="text-xs text-slate-400">{isDe ? 'Geplanter Solo-Betrieb · Wiesbaden' : 'Planned solo operation · Wiesbaden'}</p>
        </div>
      </header>

      <div className="rounded-xl border border-amber-700/60 bg-amber-950/25 p-4 space-y-2">
        <p className="flex items-center gap-2 font-semibold text-amber-200"><Lock className="h-4 w-4"/>{isDe ? 'Keine Kurieraufträge freigegeben' : 'No courier jobs are authorised'}</p>
        <p className="text-sm leading-6 text-amber-100/85">
          {isDe
            ? 'Es gibt derzeit keine bestätigten Kundenaufträge, keine zugewiesenen Fahrer und keine freigegebenen Transportverfahren. Abholung, Übergabe, digitale Unterschrift, Barcode-Scan und Temperaturaufzeichnung sind deshalb deaktiviert.'
            : 'There are currently no confirmed customer orders, assigned drivers or approved transport procedures. Pickup, handover, digital signatures, barcode scanning and temperature recording are therefore disabled.'}
        </p>
      </div>

      <p className="flex items-start gap-2 text-xs leading-5 text-slate-500"><AlertCircle className="h-4 w-4 mt-0.5 shrink-0"/>{isDe ? 'Keine Patientendaten oder Probenkennungen in diese Vorbereitungsansicht eingeben.' : 'Do not enter patient data or specimen identifiers in this preparation view.'}</p>
    </section>
  );
};

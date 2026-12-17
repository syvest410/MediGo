import React from 'react';
import { AlertCircle, ClipboardList, Lock, MapPin } from 'lucide-react';
import { Order } from '../../types';
import { useLanguage } from '../../context/LanguageContext';

interface OrderManagementProps {
  orders: Order[];
  onCreateOrder: (newOrderData: any) => void;
  onSelectOrder: (order: Order) => void;
}

export const OrderManagement: React.FC<OrderManagementProps> = ({ orders: _orders, onCreateOrder: _onCreateOrder, onSelectOrder: _onSelectOrder }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 text-slate-100">
      <header className="flex items-center gap-3 border-b border-slate-800 pb-4">
        <div className="rounded-xl border border-slate-700 bg-slate-950 p-3 text-slate-300"><ClipboardList className="h-5 w-5"/></div>
        <div>
          <h2 className="font-bold text-base">{isDe ? 'Auftragsverwaltung' : 'Order management'}</h2>
          <p className="text-xs text-slate-400">{isDe ? 'Vorbereitungsphase – keine Live-Aufträge' : 'Pre-launch preparation – no live orders'}</p>
        </div>
      </header>

      <div className="rounded-xl border border-amber-700/60 bg-amber-950/25 p-4 space-y-2">
        <p className="flex items-center gap-2 font-semibold text-amber-200"><Lock className="h-4 w-4"/>{isDe ? 'Auftragserstellung gesperrt' : 'Order creation disabled'}</p>
        <p className="text-sm leading-6 text-amber-100/85">
          {isDe
            ? 'MediGo nimmt aktuell keine Proben oder Transportaufträge an. Die frühere Beispielmaske enthielt fiktive Kliniken, Laboradressen und Barcode-Beispiele; sie wurde entfernt. Es werden hier keine Testaufträge als echte Kundenaufträge angezeigt.'
            : 'MediGo is not currently accepting specimens or transport orders. The former demo form contained fictional clinics, laboratory addresses and barcode examples; it has been removed. No test orders are displayed here as real customer orders.'}
        </p>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 flex gap-3">
        <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-emerald-400"/>
        <div>
          <p className="text-sm font-semibold text-white">Wiesbaden, Hessen</p>
          <p className="mt-1 text-xs leading-5 text-slate-400">{isDe ? 'Geplanter Startpunkt für eine kleine regionale B2B-Pilotroute. Noch kein aktives Servicegebiet.' : 'Planned starting point for a small regional B2B pilot route. Not yet an active service area.'}</p>
        </div>
      </div>

      <p className="flex items-start gap-2 text-xs leading-5 text-slate-500"><AlertCircle className="h-4 w-4 mt-0.5 shrink-0"/>{isDe ? 'Vor Aktivierung müssen Pilotkunde, Strecke, Auftraggeber-/Absenderrolle, Warenklassifizierung, Verpackung, Versicherung und Preis schriftlich geklärt sein.' : 'Before enabling this workflow, the pilot customer, route, contracting/sender roles, cargo classification, packaging, insurance and price must be agreed in writing.'}</p>
    </section>
  );
};

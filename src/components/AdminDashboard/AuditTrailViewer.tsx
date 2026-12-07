import React from 'react';
import { AuditLog, Order } from '../../types';
import { ShieldCheck, MapPin, User, AlertCircle, Database } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface AuditTrailViewerProps {
  orders: Order[];
  selectedOrder: Order | null;
}

export const AuditTrailViewer: React.FC<AuditTrailViewerProps> = ({ orders, selectedOrder }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';

  const logs: AuditLog[] = selectedOrder
    ? [...(selectedOrder.auditLogs || [])]
    : orders.flatMap(order => order.auditLogs || []);
  logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4 text-slate-100">
      <header className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="rounded-lg border border-slate-700 bg-slate-950 p-2 text-slate-300"><ShieldCheck className="h-5 w-5"/></div>
          <div>
            <h2 className="font-bold text-base">{isDe ? 'Anwendungsprotokolle' : 'Application audit records'}</h2>
            <p className="text-xs text-slate-400">{isDe ? 'Interne Ereignisaufzeichnung – keine unabhängige Bestätigung' : 'Internal event records – not independent verification'}</p>
          </div>
        </div>
        <span className="rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-300">{logs.length} {isDe ? 'Einträge' : 'records'}</span>
      </header>

      <div className="rounded-xl border border-amber-700/60 bg-amber-950/25 p-4 flex gap-2">
        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-300"/>
        <p className="text-xs leading-5 text-amber-100/85">
          {isDe
            ? 'Diese Einträge sind Anwendungsprotokolle. Sie sind derzeit weder ein unveränderliches externes Audit noch ein GoBD-, DSGVO-, eIDAS- oder Chain-of-Custody-Konformitätsnachweis. Browser-Eingaben, Unterschriften und GPS-Werte sind nicht unabhängig attestiert.'
            : 'These are application logs. They are not currently an immutable external audit, nor proof of GoBD, GDPR, eIDAS or chain-of-custody compliance. Browser-submitted events, signatures and GPS values are not independently attested.'}
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 uppercase tracking-wide text-[10px]">
            <tr>
              <th className="p-3">{isDe ? 'Zeitpunkt' : 'Timestamp'}</th>
              <th className="p-3">{isDe ? 'Auftragsreferenz' : 'Order reference'}</th>
              <th className="p-3">{isDe ? 'Ereignis' : 'Event'}</th>
              <th className="p-3">{isDe ? 'Benutzer' : 'User'}</th>
              <th className="p-3">{isDe ? 'Standortdaten' : 'Location evidence'}</th>
              <th className="p-3">{isDe ? 'Aufzeichnung' : 'Record source'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {logs.length === 0 ? (
              <tr><td colSpan={6} className="p-6 text-center text-slate-500">{isDe ? 'Keine Einträge vorhanden.' : 'No records available.'}</td></tr>
            ) : logs.map(log => (
              <tr key={log.id} className="hover:bg-slate-800/40">
                <td className="p-3 text-slate-300 whitespace-nowrap">{new Date(log.createdAt).toLocaleString(isDe ? 'de-DE' : 'en-GB')}</td>
                <td className="p-3 font-mono text-slate-200">{log.orderId}</td>
                <td className="p-3">
                  <div className="font-semibold text-white">{log.actionDescription}</div>
                  <div className="mt-1 text-[10px] text-slate-500">{log.previousState || '—'} → {log.newState}</div>
                </td>
                <td className="p-3 text-slate-300">
                  <div className="flex items-center gap-1"><User className="h-3.5 w-3.5 text-slate-500"/>{log.userName}</div>
                  <div className="mt-1 text-[10px] text-slate-500">{log.userRole}</div>
                </td>
                <td className="p-3 text-slate-400">
                  <div className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-slate-500"/>
                    {typeof log.gpsLatitude === 'number' && typeof log.gpsLongitude === 'number'
                      ? `${log.gpsLatitude.toFixed(4)}, ${log.gpsLongitude.toFixed(4)}`
                      : (isDe ? 'Nicht erfasst' : 'Not captured')}
                  </div>
                </td>
                <td className="p-3 text-slate-400">
                  <span className="inline-flex items-center gap-1 text-[10px]"><Database className="h-3.5 w-3.5"/>{log.offlineSynced ? (isDe ? 'Alt-Sync-Angabe' : 'Legacy sync flag') : (isDe ? 'Serverdatensatz' : 'Server record')}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

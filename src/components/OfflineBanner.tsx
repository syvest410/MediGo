import React from 'react';
import { AlertCircle, Trash2, WifiOff } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface OfflineBannerProps {
  isOffline: boolean;
  pendingCount: number;
  onClearLegacyQueue: () => void;
}

export const OfflineBanner: React.FC<OfflineBannerProps> = ({ isOffline, pendingCount, onClearLegacyQueue }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';
  if (!isOffline && pendingCount === 0) return null;

  return (
    <section className="px-4 py-3 border-b border-amber-700 bg-amber-950/90 text-amber-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-2 text-xs">
        {isOffline ? <WifiOff className="h-4 w-4 mt-0.5 shrink-0 text-amber-300"/> : <AlertCircle className="h-4 w-4 mt-0.5 shrink-0 text-amber-300"/>}
        <div className="space-y-1">
          {isOffline && (
            <p className="font-bold">{isDe ? 'Keine Netzwerkverbindung' : 'No network connection'}</p>
          )}
          <p className="leading-5">
            {isOffline
              ? (isDe ? 'Operative Aktionen sind deaktiviert. MediGo speichert keine neuen Proben- oder Übergabeaktionen zur späteren Übertragung.' : 'Operational actions are disabled. MediGo does not save new specimen or custody events for later transmission.')
              : ''}
            {pendingCount > 0
              ? (isDe
                ? `${pendingCount} alte Warteschlangen-Einträge aus einer früheren Version liegen noch in diesem Browser. Sie werden nicht übertragen. Prüfen Sie sie und löschen Sie sie nur, wenn sie nicht mehr benötigt werden.`
                : `${pendingCount} legacy queue item(s) from an earlier version remain in this browser. They will not be transmitted. Review them and clear them only when they are no longer required.`)
              : ''}
          </p>
        </div>
      </div>
      {pendingCount > 0 && (
        <button onClick={onClearLegacyQueue} className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-600 bg-amber-900 hover:bg-amber-800 px-3 py-2 text-xs font-semibold min-h-[40px]">
          <Trash2 className="h-3.5 w-3.5"/>{isDe ? 'Lokale Alt-Einträge löschen' : 'Clear local legacy entries'}
        </button>
      )}
    </section>
  );
};

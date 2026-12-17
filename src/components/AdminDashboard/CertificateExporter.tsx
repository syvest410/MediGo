import React from 'react';
import { AlertCircle, FileText, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

interface CertificateExporterProps {
  orders?: unknown[];
}

export const CertificateExporter: React.FC<CertificateExporterProps> = ({ orders: _orders = [] }) => {
  const { language } = useLanguage();
  const isDe = language === 'de';

  return (
    <section className="rounded-2xl border border-amber-700/60 bg-amber-950/25 p-5 space-y-3 text-slate-100">
      <div className="flex items-center gap-3">
        <div className="rounded-xl border border-amber-700/50 bg-amber-950/50 p-3 text-amber-300"><FileText className="h-5 w-5"/></div>
        <div>
          <h2 className="font-bold text-base">{isDe ? 'Transportnachweise und PDF-Export' : 'Transport evidence and PDF export'}</h2>
          <p className="text-xs text-amber-300">{isDe ? 'Während der Pilotvorbereitung deaktiviert' : 'Disabled during pilot preparation'}</p>
        </div>
      </div>
      <p className="text-sm leading-6 text-amber-100/85">
        {isDe
          ? 'MediGo kann derzeit keine ADR-, UN 3373-, P650-, Temperatur- oder Chain-of-Custody-Zertifikate ausstellen. Es gibt keine freigegebenen Live-Transporte und keine verifizierten Sensor-/Signatur-Nachweise. Vorhandene Alt- oder Testdaten werden nicht als echte Beförderungsnachweise exportiert.'
          : 'MediGo cannot currently issue ADR, UN 3373, P650, temperature or chain-of-custody certificates. There are no approved live transports and no verified sensor/signature evidence. Legacy or test data must not be exported as real transport evidence.'}
      </p>
      <div className="flex items-start gap-2 text-xs text-slate-400">
        <ShieldAlert className="h-4 w-4 mt-0.5 shrink-0"/>
        <span>{isDe ? 'PDF-Design oder digitale Unterschrift allein belegen weder eine rechtswirksame Signatur noch die Einhaltung von Verpackungs- oder Temperaturanforderungen.' : 'A PDF layout or drawn signature alone does not establish a legally effective signature or prove packaging or temperature compliance.'}</span>
      </div>
      <div className="flex items-center gap-2 text-[11px] text-slate-500"><AlertCircle className="h-3.5 w-3.5"/>{isDe ? 'Freigabe erst nach technischer und rechtlicher Validierung.' : 'Enable only after technical and legal validation.'}</div>
    </section>
  );
};

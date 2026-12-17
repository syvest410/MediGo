import React from 'react';
import { AlertCircle, Building2, FileText, LockKeyhole, PackageCheck, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const LegalComplianceCenter: React.FC = () => {
  const { language } = useLanguage();
  const isDe = language === 'de';

  const items = [
    {
      icon: Building2,
      title: isDe ? 'Unternehmensidentität und Anbieterkennzeichnung' : 'Business identity and provider notice',
      status: isDe ? 'Offen' : 'Open',
      detail: isDe
        ? 'Rechtlichen Betreiber, Rechtsform, tatsächliche Geschäftsanschrift, Kontakt und zutreffende Register-/Steuerangaben aus echten Unterlagen ergänzen.'
        : 'Complete the actual operator, legal form, real business address, contact details and applicable register/tax information from genuine records.',
    },
    {
      icon: FileText,
      title: isDe ? 'Datenschutz und Auftragsverarbeitung' : 'Privacy and data processing',
      status: isDe ? 'Offen' : 'Open',
      detail: isDe
        ? 'Tatsächliche Datenflüsse, Zwecke, Rechtsgrundlagen, Empfänger, Speicherfristen, AV-Verträge, Hosting-Regionen und Unterauftragsverarbeiter prüfen.'
        : 'Verify actual data flows, purposes, legal bases, recipients, retention, processor agreements, hosting regions and subprocessors.',
    },
    {
      icon: PackageCheck,
      title: isDe ? 'Sender, Verpackung und Transportverantwortung' : 'Sender, packaging and transport responsibility',
      status: isDe ? 'Nicht freigegeben' : 'Not approved',
      detail: isDe
        ? 'Klassifizierung jeder Sendung, Zuständigkeit für Verpackung/Markierung/Dokumente, Annahmekriterien und konkrete P650-Anwendbarkeit schriftlich festlegen.'
        : 'Document shipment classification, responsibility for packaging/marking/documents, acceptance criteria and whether P650 applies to each consignment.',
    },
    {
      icon: ShieldAlert,
      title: isDe ? 'Arbeits- und Transportschutz' : 'Occupational and transport safety',
      status: isDe ? 'Offen' : 'Open',
      detail: isDe
        ? 'Gefährdungsbeurteilung, Unterweisung, Fahrzeug-/Ausrüstungsanforderungen, Versicherung und gegebenenfalls Gefahrgutpflichten für den tatsächlichen Betriebsumfang prüfen.'
        : 'Review risk assessment, training, vehicle/equipment requirements, insurance and any dangerous-goods duties for the actual service scope.',
    },
    {
      icon: LockKeyhole,
      title: isDe ? 'Technische Nachweise und Zugriffsschutz' : 'Technical evidence and access controls',
      status: isDe ? 'In Entwicklung' : 'In development',
      detail: isDe
        ? 'Echte Sensor-Authentifizierung, digitale Übergaben, Rollen, Protokolle, Datensicherung, Löschung und Wiederherstellung testen. Ein PDF-Export ist kein Compliance-Zertifikat.'
        : 'Test real sensor authentication, handovers, roles, logs, backups, deletion and recovery. A PDF export is not a compliance certificate.',
    },
  ];

  return (
    <div className="space-y-5 text-slate-100">
      <section className="rounded-2xl border border-amber-700/60 bg-amber-950/30 p-5 space-y-3">
        <div className="flex items-center gap-2 text-amber-200 font-bold">
          <AlertCircle className="h-5 w-5"/>{isDe ? 'Keine Compliance-Bestätigung' : 'No compliance certification'}
        </div>
        <p className="text-sm leading-6 text-amber-100/85">
          {isDe
            ? 'MediGo befindet sich in der Pilotvorbereitung. Es liegen hier keine bestätigten ADR-/P650-Freigaben, Datenschutz-Zertifikate, unterschriebenen AV-Verträge, genehmigten Transportverfahren oder behördlichen Zulassungen vor. Diese Übersicht dient nur der Arbeitsplanung.'
            : 'MediGo is in pilot preparation. This screen does not represent ADR/P650 approval, privacy certification, signed processor agreements, approved transport procedures or regulatory authorisation. It is a planning checklist only.'}
        </p>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
        <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <h2 className="font-bold text-base">{isDe ? 'Freigabe-Checkliste' : 'Readiness checklist'}</h2>
            <p className="mt-1 text-xs text-slate-400">{isDe ? 'Für den geplanten B2B-Pilotstandort Wiesbaden' : 'For the planned Wiesbaden B2B pilot base'}</p>
          </div>
          <span className="rounded-lg border border-amber-700/60 bg-amber-950/30 px-2.5 py-1 text-[11px] font-bold text-amber-300">{isDe ? 'Pilot gesperrt' : 'Pilot locked'}</span>
        </div>
        <div className="space-y-3">
          {items.map(item => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className="h-4 w-4 shrink-0 text-slate-400"/>
                    <h3 className="font-semibold text-sm text-white">{item.title}</h3>
                  </div>
                  <span className="shrink-0 rounded-md border border-amber-800/70 bg-amber-950/30 px-2 py-1 text-[10px] font-semibold text-amber-300">{item.status}</span>
                </div>
                <p className="text-xs leading-5 text-slate-400">{item.detail}</p>
              </article>
            );
          })}
        </div>
      </section>

      <p className="text-[11px] leading-5 text-slate-500">
        {isDe
          ? 'Diese Checkliste ersetzt keine Rechts-, Steuer-, Gefahrgut- oder Arbeitsschutzberatung. Jede Anforderung muss anhand des konkreten Transportguts, der Vertragsrollen und des tatsächlichen Betriebs geprüft werden.'
          : 'This checklist is not legal, tax, dangerous-goods or occupational-safety advice. Each requirement must be assessed against the actual cargo, contractual roles and operating model.'}
      </p>
    </div>
  );
};

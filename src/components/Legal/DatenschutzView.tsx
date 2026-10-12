// Entwurf, vor Veröffentlichung anwaltlich prüfen (DSGVO Art. 13)
import React from 'react';
import { ArrowLeft, Shield, Lock, FileText, Database, Server, Cookie, HelpCircle } from 'lucide-react';
import { companyConfig } from '../../config/company';

interface DatenschutzViewProps {
  onBack: () => void;
  isNightShift?: boolean;
}

export const DatenschutzView: React.FC<DatenschutzViewProps> = ({ onBack, isNightShift = false }) => {
  return (
    <div className={`min-h-screen py-12 px-4 sm:px-6 lg:px-8 transition-colors ${
      isNightShift ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
    }`}>
      <main id="main-content" tabIndex={-1} className="max-w-4xl mx-auto space-y-8 focus:outline-none">
        {/* Navigation back */}
        <div>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all min-h-[44px] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Zurück zur Startseite
          </button>
        </div>

        {/* Header */}
        <div className="border-b border-slate-200 dark:border-slate-800 pb-6">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-semibold text-xs tracking-wider uppercase mb-2">
            <Shield className="w-4 h-4" />
            Datenschutzinformation nach Art. 13 & 14 DSGVO
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Datenschutzerklärung</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Transparente Information über die Verarbeitung personenbezogener Daten im Rahmen der medizinischen Kurier- und Probenlogistik von {companyConfig.brandName}.
          </p>
        </div>

        {/* Content Sections */}
        <div className="space-y-6 text-sm leading-relaxed">
          {/* 1. Verantwortlicher */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-emerald-500" />
              1. Name und Kontaktdaten des Verantwortlichen
            </h2>
            <p className="text-slate-700 dark:text-slate-300">
              Verantwortlicher im Sinne der Datenschutz-Grundverordnung (DSGVO) und des Bundesdatenschutzgesetzes (BDSG):
            </p>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 space-y-1">
              <p className="font-bold text-slate-900 dark:text-white">{companyConfig.name}</p>
              <p>{companyConfig.legalForm}</p>
              <p>{companyConfig.address.street}</p>
              <p>{companyConfig.address.zip} {companyConfig.address.city}, {companyConfig.address.state}</p>
              <p>E-Mail: <a href={`mailto:${companyConfig.contact.email}`} className="text-emerald-600 dark:text-emerald-400 hover:underline">{companyConfig.contact.email}</a></p>
              <p>Telefon: {companyConfig.contact.phone}</p>
            </div>
            {companyConfig.dataProtectionOfficer?.name && (
              <div className="pt-2">
                <span className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">Datenschutzbeauftragter</span>
                <p className="mt-1 font-medium">{companyConfig.dataProtectionOfficer.name}</p>
                <p className="text-slate-600 dark:text-slate-400">E-Mail: {companyConfig.dataProtectionOfficer.email}</p>
              </div>
            )}
          </section>

          {/* 2. Zwecke und Rechtsgrundlagen */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Zwecke und Rechtsgrundlagen der Verarbeitung</h2>
            <p className="text-slate-700 dark:text-slate-300">
              Wir verarbeiten personenbezogene Daten unserer Auftraggeber (Kliniken, Praxen, MVZ, Labore), deren Mitarbeiter sowie Kurierfahrer ausschließlich für folgende Zwecke:
            </p>
            <ul className="list-disc list-inside space-y-2 text-slate-700 dark:text-slate-300 pl-2">
              <li>
                <strong>Vertragserfüllung & Transportabwicklung (Art. 6 Abs. 1 lit. b DSGVO):</strong> Entgegennahme von Fahraufträgen, Disposition, Durchführung des temperaturgeführten Transports biologischer Proben (UN 3373) und digitaler Übergabenachweis.
              </li>
              <li>
                <strong>Gesetzliche Dokumentationspflichten (Art. 6 Abs. 1 lit. c DSGVO):</strong> Einhaltung gefahrgutrechtlicher Vorschriften nach ADR (Verpackungsanweisung P650), Transfusionsgesetz sowie steuer- und handelsrechtliche Aufbewahrungspflichten.
              </li>
              <li>
                <strong>Berechtigte Interessen (Art. 6 Abs. 1 lit. f DSGVO):</strong> Technische Bereitstellung, Betriebssicherheit und Schutz der Webanwendung vor Cyberangriffen, Brute-Force-Versuchen und unberechtigtem Datenzugriff.
              </li>
            </ul>
          </section>

          {/* 3. Verarbeitung von Gesundheits- und Sendungsdaten (Art. 9) */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-500" />
              3. Besondere Kategorien personenbezogener Daten (Art. 9 DSGVO / § 22 BDSG)
            </h2>
            <p className="text-slate-700 dark:text-slate-300">
              Im Rahmen der Beförderung diagnostischer Proben und Laborproben gelten strenge Schutzprinzipien zur Datenminimierung:
            </p>
            <div className="space-y-2 text-slate-700 dark:text-slate-300">
              <p>
                <strong>Pseudonymisierung & Barcode-Identifikation:</strong> Sendungsbegleitdaten in der MediGo-Anwendung werden primär über pseudonyme Proben- und Auftragsnummern verarbeitet. Das Kurierpersonal erhält zu keinem Zeitpunkt Einblick in medizinische Befunde oder Diagnosen der Patienten.
              </p>
              <p>
                <strong>Rechtsgrundlage nach Art. 9 Abs. 2 lit. h DSGVO i.V.m. § 22 Abs. 1 Nr. 1 lit. b BDSG:</strong> Die Verarbeitung ist erforderlich für Zwecke der Gesundheitsvorsorge, der medizinischen Diagnostik und der Versorgung im Gesundheitsbereich auf Grundlage von Vereinbarungen zur Auftragsverarbeitung mit den versendenden medizinischen Einrichtungen.
              </p>
            </div>
          </section>

          {/* 4. Empfänger / Auftragsverarbeiter */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-500" />
              4. Empfänger und Auftragsverarbeiter
            </h2>
            <p className="text-slate-700 dark:text-slate-300">
              Zur Bereitstellung unserer Web- und Dispositionsinfrastruktur setzen wir geprüfte Dienstleister auf Grundlage von Verträgen zur Auftragsverarbeitung (AVV / DPA gem. Art. 28 DSGVO) ein:
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <Server className="w-4 h-4 text-emerald-500" />
                  Hosting & CDN: Vercel
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Anbieter: {companyConfig.dataProcessors.hosting.provider}</p>
                <p className="text-xs text-slate-700 dark:text-slate-300">Standort: {companyConfig.dataProcessors.hosting.location}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Rechtsgrundlage: {companyConfig.dataProcessors.hosting.contractBasis}</p>
              </div>

              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-2">
                <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                  <Database className="w-4 h-4 text-emerald-500" />
                  Datenbank & Backend: Supabase
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Anbieter: {companyConfig.dataProcessors.database.provider}</p>
                <p className="text-xs text-slate-700 dark:text-slate-300">Standort: {companyConfig.dataProcessors.database.location}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400">Rechtsgrundlage: {companyConfig.dataProcessors.database.contractBasis}</p>
              </div>
            </div>
          </section>

          {/* 5. Speicherdauer */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">5. Speicherdauer</h2>
            <p className="text-slate-700 dark:text-slate-300">
              Personenbezogene Daten werden gelöscht, sobald der Zweck ihrer Verarbeitung entfällt und keine gesetzlichen Aufbewahrungsfristen entgegenstehen:
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300 pl-2">
              <li>Transport- und Übergabeprotokolle: bis zu 10 Jahre nach Handels- und Steuerrecht (§ 257 HGB, § 147 AO).</li>
              <li>Temperatur- und Telemetriedaten: entsprechend den pharmazeutischen und laboratoriumsrechtlichen Nachweispflichten.</li>
              <li>Sitzungs- und Authentifizierungsdaten: werden bei Abmeldung oder nach Ablauf der Session sofort ungültig.</li>
            </ul>
          </section>

          {/* 6. Betroffenenrechte */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">6. Ihre Rechte als betroffene Person</h2>
            <p className="text-slate-700 dark:text-slate-300">
              Sie haben nach der DSGVO jederzeit folgende Rechte gegenüber dem Verantwortlichen:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <strong>Art. 15 DSGVO:</strong> Recht auf Auskunft über Ihre verarbeiteten Daten.
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <strong>Art. 16 DSGVO:</strong> Recht auf unverzügliche Berichtigung unrichtiger Daten.
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <strong>Art. 17 DSGVO:</strong> Recht auf Löschung („Recht auf Vergessenwerden“).
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <strong>Art. 18 DSGVO:</strong> Recht auf Einschränkung der Verarbeitung.
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <strong>Art. 20 DSGVO:</strong> Recht auf Datenübertragbarkeit in strukturiertem Format.
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <strong>Art. 21 DSGVO:</strong> Recht auf Widerspruch gegen die Verarbeitung.
              </div>
            </div>
          </section>

          {/* 7. Beschwerderecht bei Aufsichtsbehörde */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-emerald-500" />
              7. Beschwerderecht bei der zuständigen Aufsichtsbehörde
            </h2>
            <p className="text-slate-700 dark:text-slate-300">
              Sie haben das Recht auf Beschwerde bei einer Datenschutz-Aufsichtsbehörde (Art. 77 DSGVO). Die für Hessen zuständige Aufsichtsbehörde ist:
            </p>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 space-y-1">
              <p className="font-bold text-slate-900 dark:text-white">Der Hessische Beauftragte für Datenschutz und Informationsfreiheit (HBDI)</p>
              <p>Gustav-Stresemann-Ring 1, 65189 Wiesbaden</p>
              <p>Telefon: +49 611 1408-0 • Fax: +49 611 1408-900</p>
              <p>E-Mail: poststelle@datenschutz.hessen.de • Web: <a href="https://datenschutz.hessen.de" target="_blank" rel="noopener noreferrer" className="text-emerald-600 dark:text-emerald-400 hover:underline">datenschutz.hessen.de</a></p>
            </div>
          </section>

          {/* 8. Cookies und lokaler Speicher */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Cookie className="w-4 h-4 text-emerald-500" />
              8. Cookies und lokaler Speicher (LocalStorage)
            </h2>
            <p className="text-slate-700 dark:text-slate-300">
              Unsere Webanwendung ist datensparsam konzipiert und verzichtet vollständig auf Marketing-, Analyse-, Social-Media- oder Tracking-Cookies Dritter. Ein Cookie-Banner ist daher nach § 25 Abs. 2 Nr. 2 TDDDG nicht erforderlich.
            </p>
            
            <div className="space-y-3 pt-1">
              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="font-semibold text-slate-900 dark:text-white block mb-1">
                  1. Technisch notwendiges Sitzungscookie: <code className="text-xs bg-slate-200 dark:bg-slate-700 px-1 py-0.5 rounded">medigo_refresh_token</code>
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Zweck: Speicherung des rotierenden Sitzungstokens für autorisierte Mitarbeiter und Kuriere. Das Cookie ist als HTTP-Only, Secure und SameSite=Strict konfiguriert und auf den Pfad <code className="text-xs">/api/auth</code> beschränkt. Rechtsgrundlage: § 25 Abs. 2 Nr. 2 TDDDG i.V.m. Art. 6 Abs. 1 lit. b DSGVO.
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="font-semibold text-slate-900 dark:text-white block mb-1">
                  2. Lokaler Speicher (Browser LocalStorage)
                </span>
                <p className="text-xs text-slate-600 dark:text-slate-400 mb-1.5">
                  Im lokalen Speicher Ihres Browsers werden ausschließlich funktionale Einstellungen gespeichert, die niemals an externe Server übertragen werden:
                </p>
                <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-400 space-y-1 pl-1">
                  <li><code className="text-xs">medigo_language</code>: Gewählte Oberflächensprache (Deutsch oder Englisch).</li>
                  <li><code className="text-xs">medigo_theme_mode</code>: Gewähltes Farbschema (Hell- oder Dunkelmodus).</li>
                  <li><code className="text-xs">medigo_offline_queue_v1</code>: Zwischenspeicherung noch nicht übertragener Probenstatus-Änderungen von Kurierfahrern bei vorübergehendem Mobilfunkausfall (automatische Synchronisation bei Wiederverbindung).</li>
                </ul>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

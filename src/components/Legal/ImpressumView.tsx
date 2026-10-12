// Entwurf, vor Veröffentlichung anwaltlich prüfen (§ 5 DDG)
import React from 'react';
import { ArrowLeft, Building2, Mail, Phone, ShieldCheck, MapPin } from 'lucide-react';
import { companyConfig } from '../../config/company';

interface ImpressumViewProps {
  onBack: () => void;
  isNightShift?: boolean;
}

export const ImpressumView: React.FC<ImpressumViewProps> = ({ onBack, isNightShift = false }) => {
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
            <Building2 className="w-4 h-4" />
            Rechtliche Angaben gemäß § 5 DDG
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Impressum</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Angaben und Anbieterkennzeichnung für den medizinischen Kurierdienst {companyConfig.brandName}
          </p>
        </div>

        {/* Content Cards */}
        <div className="space-y-6 text-sm leading-relaxed">
          {/* 1. Anbieter & Rechtsform */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-500" />
              1. Dienstanbieter
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <span className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">Unternehmen & Rechtsform</span>
                <p className="font-semibold text-base mt-1 text-slate-900 dark:text-slate-100">{companyConfig.name}</p>
                <p className="text-slate-600 dark:text-slate-400">{companyConfig.legalForm}</p>
              </div>
              <div>
                <span className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">Anschrift & Sitz</span>
                <p className="mt-1 text-slate-800 dark:text-slate-200">{companyConfig.address.street}</p>
                <p className="text-slate-800 dark:text-slate-200">{companyConfig.address.zip} {companyConfig.address.city}</p>
                <p className="text-slate-600 dark:text-slate-400">{companyConfig.address.state}, {companyConfig.address.country}</p>
              </div>
            </div>
          </section>

          {/* 2. Vertretungsberechtigte */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. Vertretungsberechtigte Personen</h2>
            <p className="text-slate-700 dark:text-slate-300">
              Vertreten durch die Geschäftsführung:
            </p>
            <ul className="list-disc list-inside space-y-1 text-slate-800 dark:text-slate-200 font-medium">
              {companyConfig.representatives.map((rep, idx) => (
                <li key={idx}>{rep}</li>
              ))}
            </ul>
          </section>

          {/* 3. Kontaktaufnahme */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-500" />
              3. Kontakt
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <span className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">Elektronische Post</span>
                <a 
                  href={`mailto:${companyConfig.contact.email}`}
                  className="inline-flex items-center gap-1.5 mt-1 font-semibold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  <Mail className="w-4 h-4" />
                  {companyConfig.contact.email}
                </a>
              </div>
              <div>
                <span className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">Telefon Zentrale</span>
                <a 
                  href={`tel:${companyConfig.contact.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1.5 mt-1 font-semibold text-slate-800 dark:text-slate-200 hover:underline"
                >
                  <Phone className="w-4 h-4" />
                  {companyConfig.contact.phone}
                </a>
              </div>
              {companyConfig.contact.dispatchPhone && (
                <div>
                  <span className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">Disposition & Fahrdienst</span>
                  <p className="mt-1 font-medium text-slate-800 dark:text-slate-200">{companyConfig.contact.dispatchPhone}</p>
                </div>
              )}
              {companyConfig.contact.emergencyPhone && (
                <div>
                  <span className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">Labor-Notfallhotline</span>
                  <p className="mt-1 font-medium text-red-600 dark:text-red-400">{companyConfig.contact.emergencyPhone}</p>
                </div>
              )}
            </div>
          </section>

          {/* 4. Register & Umsatzsteuer */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              4. Registereintragung & Steueridentifikation
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <span className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">Handelsregister</span>
                <p className="mt-1 text-slate-800 dark:text-slate-200">Registergericht: {companyConfig.register.court}</p>
                <p className="text-slate-800 dark:text-slate-200">Registernummer: {companyConfig.register.number}</p>
              </div>
              <div>
                <span className="block text-xs font-semibold uppercase text-slate-600 dark:text-slate-400">Umsatzsteuer-Identifikationsnummer</span>
                <p className="mt-1 text-slate-800 dark:text-slate-200">gemäß § 27 a Umsatzsteuergesetz:</p>
                <p className="font-mono font-semibold text-slate-900 dark:text-slate-100">{companyConfig.vatId}</p>
              </div>
            </div>
          </section>

          {/* 5. Aufsichtsbehörde */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">5. Zuständige Aufsichtsbehörde</h2>
            <p className="text-slate-800 dark:text-slate-200 font-medium">{companyConfig.supervisoryAuthority.name}</p>
            <p className="text-slate-600 dark:text-slate-400">{companyConfig.supervisoryAuthority.address}</p>
          </section>

          {/* 6. Zertifikate (Rendered only if filled) */}
          {companyConfig.heldCertificates.length > 0 && (
            <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">6. Registrierungen & Zertifikate</h2>
              <div className="space-y-2">
                {companyConfig.heldCertificates.map((cert, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg text-xs">
                    <p className="font-semibold text-slate-900 dark:text-white">{cert.name}</p>
                    <p className="text-slate-600 dark:text-slate-400">Aussteller: {cert.issuer} • Registriernummer: {cert.number} (Gültig bis: {cert.validUntil})</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 7. Streitbeilegung */}
          <section className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">7. Verbraucherstreitbeilegung</h2>
            <p className="text-slate-700 dark:text-slate-300">
              Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen. Die Dienstleistungen richten sich primär an gewerbliche und institutionelle Partner (Kliniken, Praxen und medizinische Labore).
            </p>
          </section>
        </div>
      </main>
    </div>
  );
};

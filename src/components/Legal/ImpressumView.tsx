import React from 'react';
import { ArrowLeft, Building2, CircleAlert, FileCheck2, MapPin } from 'lucide-react';
import { companyConfig, getUnfilledCompanyPlaceholders, isCompanyProfileReadyForPublication } from '../../config/company';

interface ImpressumViewProps {
  onBack: () => void;
  isNightShift?: boolean;
}

export const ImpressumView: React.FC<ImpressumViewProps> = ({ onBack, isNightShift = false }) => {
  const ready = isCompanyProfileReadyForPublication();
  const missing = getUnfilledCompanyPlaceholders();
  const panel = isNightShift
    ? 'bg-slate-900 border-slate-800'
    : 'bg-white border-slate-200';
  const heading = isNightShift ? 'text-white' : 'text-slate-900';
  const body = isNightShift ? 'text-slate-300' : 'text-slate-700';

  return (
    <div className={`min-h-screen py-10 px-4 sm:px-6 lg:px-8 ${isNightShift ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <main id="main-content" tabIndex={-1} className="max-w-4xl mx-auto space-y-6 focus:outline-none">
        <button
          onClick={onBack}
          className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium min-h-[44px] ${panel} ${body}`}
        >
          <ArrowLeft className="h-4 w-4"/>Zurück
        </button>

        <header className="border-b border-slate-200 dark:border-slate-800 pb-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-500 mb-2">
            <Building2 className="h-4 w-4"/>Anbieterinformationen
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Impressum</h1>
          <p className={`mt-2 text-sm ${body}`}>{companyConfig.brandName} · geplante regionale B2B-Pilotvorbereitung in Wiesbaden</p>
        </header>

        {!ready && (
          <section className="rounded-2xl border border-amber-700/60 bg-amber-950/30 p-5 space-y-3">
            <div className="flex items-center gap-2 text-amber-200 font-bold">
              <CircleAlert className="h-5 w-5"/>Entwurf – noch kein vollständiges Impressum
            </div>
            <p className="text-sm leading-6 text-amber-100/85">
              MediGo ist derzeit ein Projektname für einen geplanten Pilotbetrieb. Der rechtliche Betreiber,
              seine tatsächliche Niederlassungsanschrift und eine geschäftliche Kontakt-E-Mail wurden noch
              nicht bestätigt. Diese Seite ist daher kein fertiggestelltes Anbieterkennzeichen und darf nicht
              als Nachweis eines bereits registrierten oder aktiven Kurierunternehmens verstanden werden.
            </p>
            <p className="text-sm leading-6 text-amber-100/85">
              Vor einem geschäftsmäßigen digitalen Dienst müssen die tatsächlich zutreffenden Angaben
              nach § 5 DDG leicht erkennbar, unmittelbar erreichbar und ständig verfügbar sein.
              Diese Vorschau erfüllt diese Anbieterkennzeichnung noch nicht.
            </p>
            <a className="inline-block text-sm text-amber-200 underline underline-offset-2" href="https://www.gesetze-im-internet.de/ddg/__5.html" target="_blank" rel="noopener noreferrer">
              § 5 Digitale-Dienste-Gesetz (amtlicher Gesetzestext)
            </a>
          </section>
        )}

        <section className={`rounded-2xl border p-5 space-y-3 ${panel}`}>
          <h2 className={`font-bold flex items-center gap-2 ${heading}`}><MapPin className="h-4 w-4 text-emerald-500"/>Geplanter Standort</h2>
          <p className={body}>{companyConfig.operatingBase}</p>
          <p className={`text-xs leading-5 ${body}`}>
            Dies ist eine geplante betriebliche Ausgangsregion und keine Geschäftsanschrift,
            kein Firmensitz und keine ladungsfähige Anschrift.
          </p>
        </section>

        <section className={`rounded-2xl border p-5 space-y-4 ${panel}`}>
          <h2 className={`font-bold ${heading}`}>Angaben zum Diensteanbieter</h2>
          <div className="grid gap-4 sm:grid-cols-2 text-sm">
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Rechtlicher Name</p>
              <p className={`mt-1 font-semibold ${body}`}>{companyConfig.name || 'Noch nicht festgelegt'}</p>
            </div>
            {companyConfig.legalForm && (
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">Rechtsform</p>
                <p className={`mt-1 ${body}`}>{companyConfig.legalForm}</p>
              </div>
            )}
            {companyConfig.address.street && (
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">Niederlassungsanschrift</p>
                <p className={`mt-1 ${body}`}>{companyConfig.address.street}, {companyConfig.address.zip} {companyConfig.address.city}</p>
              </div>
            )}
            {companyConfig.contact.email && (
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">E-Mail</p>
                <a className="mt-1 inline-block text-emerald-500 hover:underline" href={`mailto:${companyConfig.contact.email}`}>{companyConfig.contact.email}</a>
              </div>
            )}
            {companyConfig.contact.phone && (
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">Telefon</p>
                <p className={`mt-1 ${body}`}>{companyConfig.contact.phone}</p>
              </div>
            )}
          </div>

          {companyConfig.representatives.length > 0 && (
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Vertretungsberechtigte Personen</p>
              <ul className={`mt-1 list-disc list-inside ${body}`}>
                {companyConfig.representatives.map(person => <li key={person}>{person}</li>)}
              </ul>
            </div>
          )}

          {companyConfig.register.court && companyConfig.register.number && (
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Registereintragung</p>
              <p className={body}>{companyConfig.register.court} · {companyConfig.register.number}</p>
            </div>
          )}

          {companyConfig.vatId && (
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Umsatzsteuer-Identifikationsnummer</p>
              <p className={body}>{companyConfig.vatId}</p>
            </div>
          )}

          {companyConfig.wirtschaftId && (
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Wirtschafts-Identifikationsnummer</p>
              <p className={body}>{companyConfig.wirtschaftId}</p>
            </div>
          )}

          {companyConfig.supervisoryAuthority.name && (
            <div>
              <p className="text-xs uppercase tracking-wide text-slate-500">Aufsichtsbehörde (sofern für die angebotene Tätigkeit einschlägig)</p>
              <p className={body}>{companyConfig.supervisoryAuthority.name}</p>
              <p className={body}>{companyConfig.supervisoryAuthority.address}</p>
            </div>
          )}
        </section>

        <section className={`rounded-2xl border p-5 space-y-3 ${panel}`}>
          <h2 className={`font-bold flex items-center gap-2 ${heading}`}><FileCheck2 className="h-4 w-4 text-emerald-500"/>Prüfliste vor Veröffentlichung</h2>
          <ul className={`list-disc list-inside space-y-2 text-sm ${body}`}>
            <li>Rechtlichen Betreiber und tatsächliche Niederlassungsanschrift festlegen.</li>
            <li>Erreichbare geschäftliche E-Mail-Adresse und geeignete Kontaktmöglichkeit eintragen.</li>
            <li>Rechtsform und vertretungsberechtigte Personen nur entsprechend der tatsächlichen Unternehmensform ergänzen.</li>
            <li>Registergericht und Registernummer nur nennen, wenn eine tatsächliche Registereintragung besteht.</li>
            <li>Umsatzsteuer-Identifikationsnummer oder Wirtschafts-Identifikationsnummer nur nennen, wenn sie zugeteilt wurde.</li>
            <li>Zuständige Aufsichtsbehörde nur nennen, wenn die konkrete Tätigkeit einer behördlichen Zulassung unterliegt; berufsrechtliche Angaben nur bei tatsächlich reglementiertem Beruf.</li>
            <li>Angaben mit Registerauszügen, steuerlichen Bescheiden und gegebenenfalls einer Rechtsberatung abgleichen.</li>
          </ul>
          <p className="text-[11px] leading-5 text-slate-500">
            Interner Profilstatus: {missing.length} noch offene Angaben bzw. Prüfungen. Die Liste ist eine Arbeitshilfe,
            keine abschließende rechtliche Bewertung.
          </p>
        </section>
      </main>
    </div>
  );
};

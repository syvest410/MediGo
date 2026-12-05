import React from 'react';
import { ArrowLeft, Shield, CircleAlert, Database, Cookie, UserRound, Server, Scale } from 'lucide-react';
import { companyConfig } from '../../config/company';

interface DatenschutzViewProps {
  onBack: () => void;
  isNightShift?: boolean;
}

export const DatenschutzView: React.FC<DatenschutzViewProps> = ({ onBack, isNightShift = false }) => {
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
            <Shield className="h-4 w-4"/>Datenschutz
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Datenschutzhinweise</h1>
          <p className={`mt-2 text-sm ${body}`}>{companyConfig.brandName} · Vorbereitungsstand für einen geplanten B2B-Pilot in Wiesbaden</p>
        </header>

        <section className="rounded-2xl border border-amber-700/60 bg-amber-950/30 p-5 space-y-3">
          <div className="flex items-center gap-2 font-bold text-amber-200">
            <CircleAlert className="h-5 w-5"/>Entwurf – keine vollständige Datenschutzerklärung
          </div>
          <p className="text-sm leading-6 text-amber-100/85">
            Der rechtliche Betreiber, die konkreten Verarbeitungszwecke, Rechtsgrundlagen, Empfänger,
            Datenstandorte, Aufbewahrungsregeln und Verträge mit Dienstleistern sind noch nicht vollständig
            verifiziert. Diese Seite ist daher kein Ersatz für die Informationen nach Art. 13 und 14 DSGVO.
          </p>
          <p className="text-sm leading-6 text-amber-100/85 font-semibold">
            Bitte keine Patientennamen, Diagnosen, Gesundheitsdaten, Probenkennungen, Unterschriften oder
            echten Transportdaten in dieser Pilotversion eingeben. Der operative Transportbetrieb ist nicht freigegeben.
          </p>
        </section>

        <section className={`rounded-2xl border p-5 space-y-3 ${panel}`}>
          <h2 className={`font-bold flex items-center gap-2 ${heading}`}><UserRound className="h-4 w-4 text-emerald-500"/>1. Verantwortlicher</h2>
          <p className={body}>
            Als Verantwortlicher im Sinne der DSGVO muss die tatsächlich betreibende natürliche oder juristische
            Person mit vollständigem Namen und erreichbarer Anschrift benannt werden.
          </p>
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 text-sm space-y-1">
            <p className="font-semibold text-white">{companyConfig.name || 'Rechtlicher Betreiber noch nicht festgelegt'}</p>
            {companyConfig.address.street && <p className={body}>{companyConfig.address.street}</p>}
            {(companyConfig.address.zip || companyConfig.address.city) && <p className={body}>{companyConfig.address.zip} {companyConfig.address.city}</p>}
            {companyConfig.contact.email && <p className={body}>E-Mail: {companyConfig.contact.email}</p>}
            {!companyConfig.contact.email && <p className="text-amber-300">Kontaktadresse noch nicht festgelegt.</p>}
          </div>
          {companyConfig.dataProtectionOfficer && (
            <p className={body}>Datenschutzbeauftragter: {companyConfig.dataProtectionOfficer.name} · {companyConfig.dataProtectionOfficer.email}</p>
          )}
          {!companyConfig.dataProtectionOfficer && (
            <p className={`text-xs ${body}`}>Es ist derzeit kein Datenschutzbeauftragter in der Konfiguration benannt. Ob eine Benennungspflicht besteht, muss anhand der tatsächlichen Verarbeitung geprüft werden.</p>
          )}
        </section>

        <section className={`rounded-2xl border p-5 space-y-3 ${panel}`}>
          <h2 className={`font-bold ${heading}`}>2. Geplante Datenkategorien und Zwecke</h2>
          <p className={body}>
            Für die spätere B2B-Pilotanbahnung können – abhängig von den tatsächlich aktivierten Formularen –
            geschäftliche Kontaktdaten wie Name, Einrichtung, geschäftliche E-Mail-Adresse, Telefonnummer und
            Nachrichteninhalt verarbeitet werden. Bei einem späteren Kundenportal könnten außerdem Benutzerkonten,
            Rollen, Anmelde- und Sicherheitsereignisse sowie Auftrags- und Übergabeinformationen anfallen.
          </p>
          <p className={body}>
            Zwecke und Rechtsgrundlagen müssen je Verarbeitungsvorgang festgelegt werden. Eine Vertragsabwicklung
            kann beispielsweise Art. 6 Abs. 1 lit. b DSGVO betreffen; Sicherheitsprotokolle können – nach
            Interessenabwägung – auf Art. 6 Abs. 1 lit. f DSGVO beruhen. Diese Grundlagen sind noch nicht für
            einen realen Geschäftsbetrieb freigegeben.
          </p>
          <p className={body}>
            Gesundheitsdaten oder andere besondere Kategorien nach Art. 9 DSGVO sollen in dieser Vorbereitungsphase
            nicht eingegeben werden. Vor einer späteren Verarbeitung müssen Rollen, Verantwortlichkeiten,
            Rechtsgrundlagen, Datenminimierung, Schutzmaßnahmen und gegebenenfalls Auftragsverarbeitung gesondert
            geprüft werden.
          </p>

          <p className={body}>
            Bei tatsächlich aktivierten Formularen muss vor dem Absenden klar sein, welche Angaben freiwillig
            oder für eine gewünschte vorvertragliche Bearbeitung erforderlich sind und welche Folgen es hat,
            wenn Pflichtangaben fehlen. Diese Angaben müssen am jeweiligen Formular und nicht nur in dieser
            allgemeinen Entwurfsseite stehen.
          </p>
          <p className={body}>
            Eine abschließende Aussage zu automatisierten Einzelentscheidungen oder Profiling nach Art. 22 DSGVO
            ist für die spätere Produktivversion noch nicht erstellt. Vor Freigabe ist zu prüfen, ob eine solche
            Verarbeitung tatsächlich stattfindet und welche Informationen dazu erforderlich sind.
          </p>
        </section>

        <section className={`rounded-2xl border p-5 space-y-3 ${panel}`}>
          <h2 className={`font-bold ${heading}`}>3. Daten aus anderen Quellen (Art. 14 DSGVO)</h2>
          <p className={body}>
            Falls MediGo später personenbezogene Kontaktdaten nicht direkt von der betroffenen Person erhält –
            zum Beispiel aus einer Einrichtungswebsite, einem öffentlich zugänglichen Branchenverzeichnis oder
            einer sonstigen öffentlich zugänglichen Quelle –, müssen die Informationspflichten nach Art. 14 DSGVO
            gesondert erfüllt werden. Öffentlich abrufbar bedeutet nicht automatisch frei für jede weitere Nutzung.
          </p>
          <p className={body}>
            Für einen solchen Vorgang wären insbesondere die konkrete Quelle und das Erhebungsdatum, Datenkategorien,
            Zweck, Rechtsgrundlage, Empfänger, Speicherfrist bzw. deren Kriterien, Betroffenenrechte und gegebenenfalls
            Drittlandübermittlungen zu dokumentieren. Die Information muss grundsätzlich spätestens innerhalb eines
            Monats, bei der ersten Kommunikation oder bei der ersten Offenlegung – je nachdem, was zuerst einschlägig
            ist – erfolgen. Gesetzliche Ausnahmen sind im Einzelfall zu prüfen.
          </p>
          <p className={body}>
            Für eine spätere Interessentenverwaltung ist ein Quellenvermerk pro Kontakt vorgesehen. Diese Funktion
            ist keine Freigabe zum massenhaften Sammeln personenbezogener Kontaktdaten.
          </p>
          <a className="inline-block text-emerald-500 hover:underline text-sm" href="https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=de" target="_blank" rel="noopener noreferrer">
            DSGVO – amtlicher Verordnungstext
          </a>
        </section>

        <section className={`rounded-2xl border p-5 space-y-3 ${panel}`}>
          <h2 className={`font-bold ${heading}`}>4. Geschäftliche Kontaktaufnahme und Direktwerbung</h2>
          <p className={body}>
            Eine mögliche Verarbeitung geschäftlicher Kontaktdaten zur Anbahnung von B2B-Kontakten ist getrennt
            von der Zulässigkeit des jeweiligen Werbekanals zu prüfen. Ein berechtigtes Interesse nach Art. 6
            Abs. 1 lit. f DSGVO ersetzt keine erforderliche Einwilligung nach Wettbewerbsrecht.
          </p>
          <p className={body}>
            Insbesondere verlangt § 7 Abs. 2 Nr. 2 UWG für Werbe-E-Mails grundsätzlich eine vorherige ausdrückliche
            Einwilligung; dies gilt auch im B2B-Bereich. Die Bestandskundenausnahme des § 7 Abs. 3 UWG ist eng
            begrenzt. Werbeanrufe gegenüber sonstigen Marktteilnehmern setzen zumindest eine mutmaßliche
            Einwilligung voraus, die anhand konkreter Umstände des Einzelfalls begründet werden muss.
          </p>
          <p className={body}>
            Bei Direktwerbung besteht nach Art. 21 Abs. 2 und 3 DSGVO jederzeit ein Widerspruchsrecht. Nach einem
            Widerspruch dürfen personenbezogene Daten nicht mehr für diese Direktwerbung verarbeitet werden.
            Widersprüche und Sperrvermerke müssen dauerhaft berücksichtigt werden.
          </p>
          <a className="inline-block text-emerald-500 hover:underline text-sm" href="https://www.gesetze-im-internet.de/uwg_2004/__7.html" target="_blank" rel="noopener noreferrer">
            § 7 UWG – unzumutbare Belästigungen (amtlicher Gesetzestext)
          </a>
        </section>

        <section className={`rounded-2xl border p-5 space-y-3 ${panel}`}>
          <h2 className={`font-bold flex items-center gap-2 ${heading}`}><Server className="h-4 w-4 text-emerald-500"/>5. Empfänger und technische Dienstleister</h2>
          <p className={body}>
            Der Quellcode integriert Vercel für die Bereitstellung und Supabase PostgreSQL als Datenbank.
            Das tatsächliche Produktionsprojekt, seine Region, Protokollierung, Backups, Unterauftragsverarbeiter,
            Fernzugriffe und vertraglichen Datenschutzgarantien müssen vor Produktivbetrieb kontrolliert werden.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-1">
              <p className="font-semibold text-white">Hosting: {companyConfig.dataProcessors.hosting.provider}</p>
              <p className="text-xs text-slate-400">Region: {companyConfig.dataProcessors.hosting.location}</p>
              <p className="text-xs text-slate-400">Vertragsstatus: {companyConfig.dataProcessors.hosting.contractBasis}</p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-1">
              <p className="font-semibold text-white">Datenbank: {companyConfig.dataProcessors.database.provider}</p>
              <p className="text-xs text-slate-400">Region: {companyConfig.dataProcessors.database.location}</p>
              <p className="text-xs text-slate-400">Vertragsstatus: {companyConfig.dataProcessors.database.contractBasis}</p>
            </div>
          </div>
          <p className={body}>
            Etwaige Drittlandübermittlungen und geeignete Garantien (z. B. Angemessenheitsbeschluss oder
            Standardvertragsklauseln, soweit einschlägig) dürfen erst nach Prüfung der konkreten Verträge und
            Datenflüsse beschrieben werden. Ein Code-Integrationseintrag ist kein Nachweis eines AV-Vertrags nach Art. 28 DSGVO.
          </p>
        </section>

        <section className={`rounded-2xl border p-5 space-y-3 ${panel}`}>
          <h2 className={`font-bold flex items-center gap-2 ${heading}`}><Cookie className="h-4 w-4 text-emerald-500"/>6. Cookies und lokaler Speicher</h2>
          <p className={body}>
            Der aktuelle Code enthält ein HTTP-only Refresh-Session-Cookie für angemeldete Tests sowie
            Browser-Speicher für Oberflächeneinstellungen und eine ältere Offline-Warteschlange. Die frühere
            automatische Übertragung dieser Warteschlange ist deaktiviert; vorhandene Einträge können dennoch
            in Browsern verbleiben und müssen vor einem echten Einsatz kontrolliert behandelt werden.
          </p>
          <p className={body}>
            Ob einzelne Speicher- oder Zugriffsvorgänge nach § 25 TDDDG unbedingt erforderlich sind oder eine
            Einwilligung benötigen, ist anhand der tatsächlich eingesetzten Funktionen und Einstellungen zu prüfen.
            Ein pauschaler Verzicht auf ein Einwilligungsbanner wird hier nicht behauptet.
          </p>
        </section>

        <section className={`rounded-2xl border p-5 space-y-3 ${panel}`}>
          <h2 className={`font-bold flex items-center gap-2 ${heading}`}><Database className="h-4 w-4 text-emerald-500"/>7. Speicherdauer</h2>
          <p className={body}>
            Es wird keine pauschale Speicherfrist für sämtliche Daten festgelegt. Für jede Datenkategorie sind
            Zweck, Rechtsgrundlage, gesetzliche Aufbewahrungspflichten, Löschfristen, Sperrung und gegebenenfalls
            Anonymisierung gesondert zu dokumentieren. Eine generische Fünf- oder Zehnjahresfrist wird nicht zugesagt.
          </p>
        </section>

        <section className={`rounded-2xl border p-5 space-y-3 ${panel}`}>
          <h2 className={`font-bold flex items-center gap-2 ${heading}`}><Scale className="h-4 w-4 text-emerald-500"/>8. Rechte und Beschwerdemöglichkeit</h2>
          <p className={body}>
            Betroffene Personen haben – unter den gesetzlichen Voraussetzungen – Rechte auf Auskunft,
            Berichtigung, Löschung, Einschränkung, Datenübertragbarkeit, Widerruf erteilter Einwilligungen und
            Widerspruch sowie das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren
            (Art. 15–21 und Art. 77 DSGVO). Bei einer Verarbeitung zum Zweck der Direktwerbung kann jederzeit
            Widerspruch eingelegt werden; danach werden die Daten nicht mehr für diese Zwecke verarbeitet.
          </p>
          <p className={body}>
            Für Hessen ist der Hessische Beauftragte für Datenschutz und Informationsfreiheit (HBDI) zuständig.
            Offizielle Informationen: <a className="text-emerald-500 hover:underline" href="https://datenschutz.hessen.de" target="_blank" rel="noopener noreferrer">datenschutz.hessen.de</a>.
          </p>
        </section>

        <section className="rounded-2xl border border-amber-700/60 bg-amber-950/20 p-5 space-y-2">
          <h2 className="font-bold text-amber-200">Vor einem Livebetrieb zwingend zu vervollständigen</h2>
          <ul className="list-disc list-inside space-y-1 text-sm leading-6 text-amber-100/85">
            <li>Verantwortlicher, Kontakt und gegebenenfalls Datenschutzbeauftragter.</li>
            <li>Jedes Formular und jeder technische Datenfluss einschließlich Hosting-Logs, Datenbank, Backups und E-Mail.</li>
            <li>Für direkte Datenerhebung Art. 13 und für Daten aus anderen Quellen Art. 14 DSGVO einschließlich konkreter Quellen und Informationszeitpunkt.</li>
            <li>Zwecke, Rechtsgrundlagen, Datenkategorien, Empfänger, Drittlandtransfers, Speicherfristen und Pflicht-/Freiwilligkeitsangaben.</li>
            <li>Bei Interessentenansprache Werbekanal separat nach § 7 UWG prüfen; E-Mail-Werbung nicht allein auf eine DSGVO-Interessenabwägung stützen; Widersprüche und Sperrlisten umsetzen.</li>
            <li>AV-Verträge, technische und organisatorische Maßnahmen, Rollen und Berechtigungen.</li>
            <li>Speicher- und Löschkonzept, Betroffenenanfragen und gegebenenfalls Datenschutz-Folgenabschätzung.</li>
            <li>Prüfung der Cookie-/Local-Storage-Nutzung nach § 25 TDDDG, einschließlich des tatsächlich installierten Frontend- und Hosting-Verhaltens.</li>
          </ul>
        </section>
      </main>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import { Calculator, Calendar, Euro, MapPin, Save, Info } from 'lucide-react';
import { BaseTariffSettings, GermanFederalState } from '../../types';
import { getTariffSettings, updateTariffSettings } from '../../lib/db';
import { checkGermanPublicHoliday, calculateDynamicOrderTariff } from '../../lib/billingEngine';
import { useLanguage } from '../../context/LanguageContext';

const todayLocal = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};

const money = (value: number) => value.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });

export const TariffHolidayManager: React.FC = () => {
  const { language } = useLanguage();
  const isDe = language === 'de';
  const [settings, setSettings] = useState<BaseTariffSettings>({ ...getTariffSettings() });
  const [isSaved, setIsSaved] = useState(false);

  // A deliberately illustrative scenario. Enter measured route distance/time for each real quotation.
  const [simDate, setSimDate] = useState(todayLocal());
  const [simKm, setSimKm] = useState(30);
  const [simHours, setSimHours] = useState(1.5);
  const [simBoxes, setSimBoxes] = useState(1);
  const [simTemperatureControlled, setSimTemperatureControlled] = useState(true);
  const [simExpress, setSimExpress] = useState(false);
  const [simAdditionalJobCosts, setSimAdditionalJobCosts] = useState(0);

  type NumericTariffKey = Exclude<keyof BaseTariffSettings, 'selectedState' | 'vatTreatment'>;

  const updateNumber = (key: NumericTariffKey, value: string) => {
    const numeric = value.trim() === '' ? 0 : Number(value);
    if (!Number.isFinite(numeric)) return;
    setSettings(previous => ({ ...previous, [key]: numeric }));
  };

  const handleSave = () => {
    updateTariffSettings(settings);
    setIsSaved(true);
    window.setTimeout(() => setIsSaved(false), 2500);
  };

  const holiday = useMemo(
    () => checkGermanPublicHoliday(simDate, settings.selectedState),
    [simDate, settings.selectedState],
  );

  const quote = useMemo(() => calculateDynamicOrderTariff({
    distanceKm: simKm,
    workingHours: simHours,
    specimenBoxCount: simBoxes,
    isTemperatureControlled: simTemperatureControlled,
    isExpressEmergency: simExpress,
    pickupDate: simDate,
    additionalJobCostsEur: simAdditionalJobCosts,
  }, settings), [
    simKm, simHours, simBoxes, simTemperatureControlled, simExpress, simDate, simAdditionalJobCosts, settings,
  ]);

  const text = {
    heading: isDe ? 'Wiesbaden-Pilot: interne Preiskalkulation' : 'Wiesbaden pilot: internal pricing model',
    sub: isDe
      ? 'Kostenbasierte Planung für einen Solo-Kurier. Dies sind editierbare Annahmen, keine Marktgarantie und kein Kundenvertrag.'
      : 'Cost-based planning for a solo courier. These are editable assumptions, not a market guarantee or customer contract.',
    assumptions: isDe ? 'Betriebliche Kostenannahmen' : 'Operating cost assumptions',
    quote: isDe ? 'Beispielrechnung für eine Direktfahrt' : 'Illustrative direct-run estimate',
    net: isDe ? 'Kalkulierter Nettoplanwert (kein Angebot)' : 'Calculated net planning figure (not an offer)',
    directCost: isDe ? 'Direkte und zugeordnete Kosten' : 'Direct and allocated costs',
    reserve: isDe ? 'Risikoreserve' : 'Risk reserve',
    workingTime: isDe ? 'Arbeitszeit gesamt (Stunden)' : 'Total working time (hours)',
    distance: isDe ? 'Gefahrene Kilometer insgesamt' : 'Total driven kilometres',
    distanceHelp: isDe ? 'Einschließlich Leerfahrt, Rückfahrt oder Umpositionierung.' : 'Include empty return or repositioning mileage.',
    timeHelp: isDe ? 'Fahrt, Abholung, Wartezeit, Übergabe und auftragsbezogene Administration.' : 'Driving, pickup, waiting, handover and job-related administration.',
    taxUnknown: isDe
      ? 'Umsatzsteuerstatus nicht bestätigt. Es wird nur ein Nettoplanwert gezeigt; keine Rechnung aus dieser Vorschau erstellen.'
      : 'VAT treatment is unconfirmed. Only a net planning figure is shown; do not issue an invoice from this preview.',
  };

  return (
    <div className="space-y-5 text-slate-100">
      <section className="rounded-2xl border border-amber-700/60 bg-amber-950/30 p-4 flex gap-3">
        <Info className="w-5 h-5 mt-0.5 shrink-0 text-amber-400" />
        <div className="space-y-1">
          <h2 className="font-bold text-sm text-amber-200">{text.heading}</h2>
          <p className="text-xs leading-5 text-amber-100/80">{text.sub}</p>
          <p className="text-xs leading-5 text-amber-100/80">
            {isDe
              ? 'Die Kalkulation berücksichtigt die Rückfahrt/Leerfahrt, Arbeitszeit, Fahrzeugkosten, anteilige Fixkosten, Material, Risikoreserve und Zielmarge. Tatsächliche Versicherungs-, Fahrzeug-, Steuer- und Buchhaltungskosten müssen noch eingesetzt werden.'
              : 'The model includes return/deadhead mileage, working time, vehicle costs, allocated fixed costs, supplies, a risk reserve and target margin. Replace the illustrative figures with actual insurance, vehicle, tax and accounting costs.'}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="font-bold text-sm flex items-center gap-2"><Euro className="w-4 h-4 text-emerald-400" />{text.assumptions}</h3>
          <button onClick={handleSave} className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 hover:bg-emerald-600 px-3 py-2 text-xs font-bold">
            <Save className="w-3.5 h-3.5" />{isSaved ? (isDe ? 'Für Sitzung gespeichert' : 'Saved for session') : (isDe ? 'Annahmen übernehmen' : 'Apply assumptions')}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Eigene Arbeitszeit-Kalkulation (€/h)' : 'Owner labour allocation (€/hour)'}</span>
            <input type="number" min="0" step="1" value={settings.ownerHourlyCostEur} onChange={e => updateNumber('ownerHourlyCostEur', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Fahrzeugkosten (€/km)' : 'Vehicle running cost (€/km)'}</span>
            <input type="number" min="0" step="0.05" value={settings.vehicleCostPerKmEur} onChange={e => updateNumber('vehicleCostPerKmEur', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Fixkosten pro Monat (€)' : 'Fixed monthly overhead (€)'}</span>
            <input type="number" min="0" step="25" value={settings.monthlyFixedCostsEur} onChange={e => updateNumber('monthlyFixedCostsEur', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Geplante abrechenbare Fahrten / Monat' : 'Planned billable jobs / month'}</span>
            <input type="number" min="1" step="1" value={settings.plannedBillableJobsPerMonth} onChange={e => updateNumber('plannedBillableJobsPerMonth', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Material / Handling je Auftrag (€)' : 'Supplies / handling per job (€)'}</span>
            <input type="number" min="0" step="0.50" value={settings.consumablesPerJobEur} onChange={e => updateNumber('consumablesPerJobEur', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Temperaturführung je Auftrag (€)' : 'Temperature-control allowance per job (€)'}</span>
            <input type="number" min="0" step="0.50" value={settings.temperatureControlCostPerJobEur} onChange={e => updateNumber('temperatureControlCostPerJobEur', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Handling je weiterer Box (€)' : 'Handling per additional box (€)'}</span>
            <input type="number" min="0" step="0.50" value={settings.extraBoxHandlingEur} onChange={e => updateNumber('extraBoxHandlingEur', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Risikoreserve (%)' : 'Risk reserve (%)'}</span>
            <input type="number" min="0" max="50" step="1" value={settings.riskReservePercent} onChange={e => updateNumber('riskReservePercent', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Ziel-Bruttomarge (%)' : 'Target gross margin (%)'}</span>
            <input type="number" min="0" max="59" step="1" value={settings.targetGrossMarginPercent} onChange={e => updateNumber('targetGrossMarginPercent', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Mindestpreis netto (€)' : 'Minimum net charge (€)'}</span>
            <input type="number" min="0" step="1" value={settings.minimumNetPriceEur} onChange={e => updateNumber('minimumNetPriceEur', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Express-Aufschlag (%)' : 'Express markup (%)'}</span>
            <input type="number" min="0" max="300" step="5" value={settings.expressMarkupPercent} onChange={e => updateNumber('expressMarkupPercent', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Wochenend-Aufschlag (%)' : 'Weekend markup (%)'}</span>
            <input type="number" min="0" max="300" step="5" value={settings.weekendMarkupPercent} onChange={e => updateNumber('weekendMarkupPercent', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Feiertags-Aufschlag (%)' : 'Public-holiday markup (%)'}</span>
            <input type="number" min="0" max="300" step="5" value={settings.holidayMarkupPercent} onChange={e => updateNumber('holidayMarkupPercent', e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Bundesland' : 'Federal state'}</span>
            <select value={settings.selectedState} onChange={e => setSettings(previous => ({ ...previous, selectedState: e.target.value as GermanFederalState }))} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white">
              <option value="HE">Hessen</option>
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Umsatzsteuer-Behandlung' : 'VAT treatment'}</span>
            <select value={settings.vatTreatment} onChange={e => setSettings(previous => ({ ...previous, vatTreatment: e.target.value as BaseTariffSettings['vatTreatment'] }))} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white">
              <option value="UNCONFIRMED">{isDe ? 'Noch nicht bestätigt' : 'Not confirmed'}</option>
              <option value="STANDARD_19">{isDe ? 'Regelbesteuerung (19% prüfen)' : 'Standard VAT (verify 19%)'}</option>
              <option value="KLEINUNTERNEHMER">{isDe ? 'Kleinunternehmerregelung (§ 19 UStG prüfen)' : 'Small-business scheme (§ 19 UStG)'}</option>
            </select>
          </label>
        </div>

        <p className="text-[11px] leading-5 text-slate-500">
          {isDe
            ? 'Die Einstellungen gelten nur in dieser laufenden Anwendungssitzung und sind keine dauerhaft gespeicherten Vertragskonditionen.'
            : 'These settings apply only in the current app session and are not persistent signed contract terms.'}
        </p>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
        <h3 className="font-bold text-sm flex items-center gap-2 border-b border-slate-800 pb-3">
          <Calculator className="w-4 h-4 text-emerald-400"/>{text.quote}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Datum' : 'Date'}</span>
            <input type="date" value={simDate} onChange={e => setSimDate(e.target.value)} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="flex items-center gap-1 text-slate-300"><MapPin className="h-3 w-3"/>{text.distance}</span>
            <input type="number" min="0.1" step="0.1" value={simKm} onChange={e => setSimKm(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{text.workingTime}</span>
            <input type="number" min="0.1" step="0.1" value={simHours} onChange={e => setSimHours(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Anzahl Boxen' : 'Number of boxes'}</span>
            <input type="number" min="1" max="500" step="1" value={simBoxes} onChange={e => setSimBoxes(Number(e.target.value))} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
          </label>
          <label className="space-y-1">
            <span className="block text-slate-300">{isDe ? 'Zusätzliche auftragsbezogene Kosten (€)' : 'Additional job-specific costs (€)'}</span>
            <input type="number" min="0" step="0.50" value={simAdditionalJobCosts} onChange={e => setSimAdditionalJobCosts(Math.max(0, Number(e.target.value) || 0))} className="w-full rounded-lg border border-slate-700 bg-slate-950 p-2.5 text-white"/>
            <span className="block text-[10px] text-slate-500">{isDe ? 'z. B. Parken, Maut oder externe Handhabung' : 'e.g. parking, tolls or external handling'}</span>
          </label>
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-slate-300">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={simTemperatureControlled} onChange={e => setSimTemperatureControlled(e.target.checked)} className="rounded border-slate-600 bg-slate-950"/>
            {isDe ? 'Temperaturgeführter Aufwand berücksichtigen' : 'Include temperature-control costs'}
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={simExpress} onChange={e => setSimExpress(e.target.checked)} className="rounded border-slate-600 bg-slate-950"/>
            {isDe ? 'Expressfahrt' : 'Express run'}
          </label>
        </div>
        <p className="text-[11px] text-slate-500">{text.distanceHelp} {text.timeHelp}</p>

        <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs text-slate-300">
          <Calendar className="h-4 w-4 text-amber-400"/>
          <span>
            {holiday.isHoliday
              ? (isDe ? `Gesetzlicher Feiertag in ${settings.selectedState === 'HE' ? 'Hessen' : 'ausgewähltem Bundesland'}: ${holiday.name}` : `Public holiday: ${holiday.name}`)
              : holiday.isWeekend
                ? (isDe ? `Wochenendtermin: ${holiday.dayOfWeekName}` : `Weekend date: ${holiday.dayOfWeekName}`)
                : (isDe ? `Kein gesetzlicher Feiertag: ${holiday.dayOfWeekName}` : `No public holiday: ${holiday.dayOfWeekName}`)}
          </span>
        </div>

        {quote.isReady && quote.priceBreakdown ? (
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <span className="block text-slate-400">{text.directCost}</span>
                <span className="block text-lg font-bold font-mono text-white">{money(quote.estimatedDirectCostEur || 0)}</span>
              </div>
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
                <span className="block text-slate-400">{text.reserve}</span>
                <span className="block text-lg font-bold font-mono text-white">{money(quote.riskReserveEur || 0)}</span>
              </div>
              <div className="rounded-xl border border-emerald-700/70 bg-emerald-950/40 p-3">
                <span className="block text-emerald-300">{text.net}</span>
                <span className="block text-xl font-extrabold font-mono text-emerald-200">{money(quote.recommendedNetPriceEur || 0)}</span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 space-y-2 text-xs">
              {[
                [isDe ? 'Arbeitszeit' : 'Labour', quote.priceBreakdown.labourCostEur],
                [isDe ? 'Fahrzeugkosten' : 'Vehicle running cost', quote.priceBreakdown.vehicleCostEur],
                [isDe ? 'Fixkosten-Anteil' : 'Allocated overhead', quote.priceBreakdown.allocatedFixedCostsEur],
                [isDe ? 'Material / Handling' : 'Supplies / handling', quote.priceBreakdown.consumablesCostEur + quote.priceBreakdown.extraBoxHandlingCostEur],
                [isDe ? 'Temperaturführung' : 'Temperature-control allowance', quote.priceBreakdown.temperatureControlCostEur],
                [isDe ? 'Zusätzliche Auftragskosten' : 'Additional job costs', quote.priceBreakdown.additionalJobCostsEur],
                [isDe ? 'Marge nach Reserve / Basispreis' : 'Margin allowance after reserve', quote.priceBreakdown.marginAllowanceEur],
              ].map(([label, amount]) => (
                <div key={String(label)} className="flex items-center justify-between text-slate-300">
                  <span>{label}</span><span className="font-mono">{money(Number(amount))}</span>
                </div>
              ))}
              {quote.priceBreakdown.expressMarkupEur > 0 && <div className="flex justify-between text-amber-300"><span>Express</span><span>{money(quote.priceBreakdown.expressMarkupEur)}</span></div>}
              {quote.priceBreakdown.weekendMarkupEur > 0 && <div className="flex justify-between text-amber-300"><span>{isDe ? 'Wochenende' : 'Weekend'}</span><span>{money(quote.priceBreakdown.weekendMarkupEur)}</span></div>}
              {quote.priceBreakdown.holidayMarkupEur > 0 && <div className="flex justify-between text-amber-300"><span>{isDe ? 'Feiertag' : 'Public holiday'}</span><span>{money(quote.priceBreakdown.holidayMarkupEur)}</span></div>}
              <div className="border-t border-slate-800 pt-2 flex justify-between font-bold text-white"><span>{isDe ? 'Preis netto' : 'Net price'}</span><span>{money(quote.recommendedNetPriceEur || 0)}</span></div>
              {quote.vatEur === null ? (
                <p className="pt-1 text-amber-300">{text.taxUnknown}</p>
              ) : (
                <>
                  <div className="flex justify-between text-slate-300"><span>{isDe ? 'Umsatzsteuer' : 'VAT'}</span><span>{money(quote.vatEur)}</span></div>
                  <div className="flex justify-between font-bold text-emerald-300"><span>{isDe ? 'Preis gesamt' : 'Total price'}</span><span>{money(quote.totalGrossEur || 0)}</span></div>
                </>
              )}
              <p className="pt-2 border-t border-slate-800 text-[11px] leading-5 text-slate-500">{quote.taxNote}</p>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-rose-800 bg-rose-950/30 p-3 text-xs text-rose-200">
            {quote.validationErrors.map(error => <p key={error}>{error}</p>)}
          </div>
        )}

        <p className="text-[11px] leading-5 text-slate-500">
          {isDe
            ? 'Nur interne Kalkulationsvorschau, kein verbindliches Angebot. Vor einem Preisangebot reale Route, Wartezeiten, Temperaturanforderung, Sendungsverantwortung, Versicherung und Steuerstatus verifizieren. Es bestehen noch keine aktiven Kundenverträge.'
            : 'Internal planning preview only, not a binding offer. Before quoting, verify the real route, waiting time, temperature requirement, custody responsibilities, insurance and VAT status. No active customer contracts are configured.'}
        </p>
      </section>
    </div>
  );
};

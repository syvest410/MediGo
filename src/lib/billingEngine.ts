import { BaseTariffSettings, GermanFederalState, VatTreatment } from '../types';

/**
 * Internal planning defaults for the one-person Wiesbaden pilot.
 * They are editable assumptions, not quoted supplier costs or customer prices.
 * Recalibrate them with actual vehicle, insurance, accounting, equipment and route data.
 */
export const DEFAULT_TARIFF_SETTINGS: BaseTariffSettings = {
  ownerHourlyCostEur: 35,
  vehicleCostPerKmEur: 0.50,
  monthlyFixedCostsEur: 600,
  plannedBillableJobsPerMonth: 40,
  consumablesPerJobEur: 6,
  temperatureControlCostPerJobEur: 8,
  extraBoxHandlingEur: 1.50,
  riskReservePercent: 10,
  targetGrossMarginPercent: 15,
  minimumNetPriceEur: 75,
  expressMarkupPercent: 25,
  weekendMarkupPercent: 50,
  holidayMarkupPercent: 100,
  selectedState: 'HE',
  vatTreatment: 'UNCONFIRMED',
};

export interface PilotQuoteInput {
  /** Total vehicle kilometres for the job, including empty return/repositioning. */
  distanceKm: number;
  /** Total working hours: driving, pickup, waiting, handover and job-specific admin. */
  workingHours: number;
  specimenBoxCount?: number;
  isTemperatureControlled?: boolean;
  isExpressEmergency?: boolean;
  pickupDate?: string;
  /** Documented job-specific costs such as parking, tolls or external handling. */
  additionalJobCostsEur?: number;
}

export interface PilotQuoteResult {
  isReady: boolean;
  validationErrors: string[];
  estimatedDirectCostEur: number | null;
  riskReserveEur: number | null;
  recommendedNetPriceEur: number | null;
  vatTreatment: VatTreatment;
  vatEur: number | null;
  totalGrossEur: number | null;
  taxNote: string;
  priceBreakdown: {
    labourCostEur: number;
    vehicleCostEur: number;
    allocatedFixedCostsEur: number;
    consumablesCostEur: number;
    temperatureControlCostEur: number;
    extraBoxHandlingCostEur: number;
    additionalJobCostsEur: number;
    directCostEur: number;
    riskReserveEur: number;
    costIncludingReserveEur: number;
    targetGrossMarginPercent: number;
    marginAllowanceEur: number;
    baseNetPriceEur: number;
    expressMarkupPercent: number;
    expressMarkupEur: number;
    weekendMarkupPercent: number;
    weekendMarkupEur: number;
    holidayMarkupPercent: number;
    holidayMarkupEur: number;
    holidayName?: string;
    subtotalNetEur: number;
    vatRatePercent: number | null;
    vatEur: number | null;
    totalGrossEur: number | null;
  } | null;
}

function money(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function isFiniteNonNegative(value: number): boolean {
  return Number.isFinite(value) && value >= 0;
}

/** Calculate Easter Sunday (Meeus/Jones/Butcher). */
export function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31) - 1;
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(Date.UTC(year, month, day));
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date.getTime());
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function sameUtcDate(a: Date, b: Date): boolean {
  return a.getUTCFullYear() === b.getUTCFullYear()
    && a.getUTCMonth() === b.getUTCMonth()
    && a.getUTCDate() === b.getUTCDate();
}

function sameUtcMonthDay(date: Date, month: number, day: number): boolean {
  return date.getUTCMonth() === month && date.getUTCDate() === day;
}

/** German statutory public holidays relevant to the selected federal state. */
export function checkGermanPublicHoliday(
  dateInput: Date | string,
  state: GermanFederalState = 'HE',
): { isHoliday: boolean; name?: string; isWeekend: boolean; dayOfWeekName: string } {
  const date = typeof dateInput === 'string'
    ? new Date(dateInput.length === 10 ? `${dateInput}T12:00:00Z` : dateInput)
    : dateInput;

  if (Number.isNaN(date.getTime())) {
    return { isHoliday: false, isWeekend: false, dayOfWeekName: 'Unbekannt' };
  }

  const dayOfWeek = date.getUTCDay();
  const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
  const dayNames = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  const dayOfWeekName = dayNames[dayOfWeek];
  const year = date.getUTCFullYear();
  const easter = getEasterSunday(year);

  const nationwideFixed: Array<[number, number, string]> = [
    [0, 1, 'Neujahr'],
    [4, 1, 'Tag der Arbeit'],
    [9, 3, 'Tag der Deutschen Einheit'],
    [11, 25, '1. Weihnachtsfeiertag'],
    [11, 26, '2. Weihnachtsfeiertag'],
  ];

  const fixedHoliday = nationwideFixed.find(([month, day]) => sameUtcMonthDay(date, month, day));
  if (fixedHoliday) {
    return { isHoliday: true, name: fixedHoliday[2], isWeekend, dayOfWeekName };
  }

  const nationwideMovable: Array<[Date, string]> = [
    [addDays(easter, -2), 'Karfreitag'],
    [addDays(easter, 1), 'Ostermontag'],
    [addDays(easter, 39), 'Christi Himmelfahrt'],
    [addDays(easter, 50), 'Pfingstmontag'],
  ];
  const movableHoliday = nationwideMovable.find(([holiday]) => sameUtcDate(date, holiday));
  if (movableHoliday) {
    return { isHoliday: true, name: movableHoliday[1], isWeekend, dayOfWeekName };
  }

  // Fronleichnam is a public holiday in Hessen (among other states).
  const corpusChristiStates: GermanFederalState[] = ['HE', 'BY', 'NW', 'BW'];
  if (
    sameUtcDate(date, addDays(easter, 60))
    && (state === 'ALL_MIX' || corpusChristiStates.includes(state))
  ) {
    return { isHoliday: true, name: 'Fronleichnam', isWeekend, dayOfWeekName };
  }

  return { isHoliday: false, isWeekend, dayOfWeekName };
}

function getTaxTreatment(
  netPrice: number,
  treatment: VatTreatment,
): { vatRatePercent: number | null; vatEur: number | null; totalGrossEur: number | null; taxNote: string } {
  if (treatment === 'STANDARD_19') {
    const vatEur = money(netPrice * 0.19);
    return {
      vatRatePercent: 19,
      vatEur,
      totalGrossEur: money(netPrice + vatEur),
      taxNote: '19% VAT applied as configured. Confirm the business tax setup with a tax adviser.',
    };
  }

  if (treatment === 'KLEINUNTERNEHMER') {
    return {
      vatRatePercent: 0,
      vatEur: 0,
      totalGrossEur: netPrice,
      taxNote: 'Kleinunternehmer treatment selected. For a newly commenced business, the relevant commencement-year turnover threshold is generally €25,000; in subsequent years the prior-year €25,000 and current-year €100,000 tests apply. Confirm total-turnover calculation, any prior business activity and invoice wording under § 19 UStG with a tax adviser before use.',
    };
  }

  return {
    vatRatePercent: null,
    vatEur: null,
    totalGrossEur: null,
    taxNote: 'VAT treatment has not been confirmed. Only the net planning figure is shown; do not issue a customer invoice from this estimate.',
  };
}

/**
 * Cost-plus estimate for a single-owner, direct B2B courier pilot.
 * The kilometres must include the empty return/reposition leg. Working hours
 * must include driving, pickup, waiting, handover and job-specific admin.
 */
export function calculateDynamicOrderTariff(
  params: PilotQuoteInput,
  tariffSettings: BaseTariffSettings = DEFAULT_TARIFF_SETTINGS,
): PilotQuoteResult {
  const errors: string[] = [];
  if (!isFiniteNonNegative(params.distanceKm) || params.distanceKm <= 0) {
    errors.push('Enter total driven kilometres, including the empty return/reposition leg.');
  }
  if (!isFiniteNonNegative(params.workingHours) || params.workingHours <= 0) {
    errors.push('Enter total working time in hours, including driving, waiting and handover.');
  }

  const positiveSettings: Array<[keyof BaseTariffSettings, number]> = [
    ['ownerHourlyCostEur', tariffSettings.ownerHourlyCostEur],
    ['vehicleCostPerKmEur', tariffSettings.vehicleCostPerKmEur],
    ['monthlyFixedCostsEur', tariffSettings.monthlyFixedCostsEur],
    ['plannedBillableJobsPerMonth', tariffSettings.plannedBillableJobsPerMonth],
    ['consumablesPerJobEur', tariffSettings.consumablesPerJobEur],
    ['temperatureControlCostPerJobEur', tariffSettings.temperatureControlCostPerJobEur],
    ['extraBoxHandlingEur', tariffSettings.extraBoxHandlingEur],
    ['minimumNetPriceEur', tariffSettings.minimumNetPriceEur],
  ];

  positiveSettings.forEach(([key, value]) => {
    if (!isFiniteNonNegative(value) || (key === 'plannedBillableJobsPerMonth' && value <= 0)) {
      errors.push(`Pricing assumption ${String(key)} must be a non-negative number (and jobs/month must be above zero).`);
    }
  });

  if (!Number.isFinite(tariffSettings.riskReservePercent) || tariffSettings.riskReservePercent < 0 || tariffSettings.riskReservePercent > 50) {
    errors.push('Risk reserve must be between 0% and 50%.');
  }
  if (!Number.isFinite(tariffSettings.targetGrossMarginPercent) || tariffSettings.targetGrossMarginPercent < 0 || tariffSettings.targetGrossMarginPercent >= 60) {
    errors.push('Target gross margin must be at least 0% and below 60%.');
  }
  ['expressMarkupPercent', 'weekendMarkupPercent', 'holidayMarkupPercent'].forEach(key => {
    const value = tariffSettings[key as keyof BaseTariffSettings] as number;
    if (!Number.isFinite(value) || value < 0 || value > 300) errors.push(`${key} must be between 0% and 300%.`);
  });

  const additionalJobCostsEur = params.additionalJobCostsEur ?? 0;
  if (!isFiniteNonNegative(additionalJobCostsEur)) {
    errors.push('Additional job-specific costs must be a non-negative amount in EUR.');
  }

  const boxCount = params.specimenBoxCount ?? 1;
  if (!Number.isInteger(boxCount) || boxCount < 1 || boxCount > 500) {
    errors.push('Specimen box count must be an integer between 1 and 500.');
  }

  if (errors.length > 0) {
    return {
      isReady: false,
      validationErrors: errors,
      estimatedDirectCostEur: null,
      riskReserveEur: null,
      recommendedNetPriceEur: null,
      vatTreatment: tariffSettings.vatTreatment,
      vatEur: null,
      totalGrossEur: null,
      taxNote: 'Correct the missing or invalid assumptions before calculating a planning estimate.',
      priceBreakdown: null,
    };
  }

  const labourCostEur = money(params.workingHours * tariffSettings.ownerHourlyCostEur);
  const vehicleCostEur = money(params.distanceKm * tariffSettings.vehicleCostPerKmEur);
  const allocatedFixedCostsEur = money(tariffSettings.monthlyFixedCostsEur / tariffSettings.plannedBillableJobsPerMonth);
  const consumablesCostEur = money(tariffSettings.consumablesPerJobEur);
  const temperatureControlCostEur = params.isTemperatureControlled
    ? money(tariffSettings.temperatureControlCostPerJobEur)
    : 0;
  const extraBoxHandlingCostEur = money(Math.max(0, boxCount - 1) * tariffSettings.extraBoxHandlingEur);
  const additionalJobCost = money(additionalJobCostsEur);
  const directCostEur = money(
    labourCostEur + vehicleCostEur + allocatedFixedCostsEur
    + consumablesCostEur + temperatureControlCostEur + extraBoxHandlingCostEur
    + additionalJobCost,
  );
  const riskReserveEur = money(directCostEur * tariffSettings.riskReservePercent / 100);
  const costIncludingReserveEur = money(directCostEur + riskReserveEur);
  const grossMarginFactor = 1 - tariffSettings.targetGrossMarginPercent / 100;
  const priceRequiredForMargin = costIncludingReserveEur / grossMarginFactor;
  const baseNetPriceEur = money(Math.max(tariffSettings.minimumNetPriceEur, priceRequiredForMargin));

  const holidayInfo = checkGermanPublicHoliday(params.pickupDate || new Date(), tariffSettings.selectedState);
  const expressMarkupPercent = params.isExpressEmergency ? tariffSettings.expressMarkupPercent : 0;
  const holidayMarkupPercent = holidayInfo.isHoliday ? tariffSettings.holidayMarkupPercent : 0;
  const weekendMarkupPercent = !holidayInfo.isHoliday && holidayInfo.isWeekend
    ? tariffSettings.weekendMarkupPercent
    : 0;
  const expressMarkupEur = money(baseNetPriceEur * expressMarkupPercent / 100);
  const weekendMarkupEur = money(
    holidayMarkupPercent === 0 ? baseNetPriceEur * weekendMarkupPercent / 100 : 0,
  );
  const holidayMarkupEur = money(baseNetPriceEur * holidayMarkupPercent / 100);
  const subtotalNetEur = money(baseNetPriceEur + expressMarkupEur + weekendMarkupEur + holidayMarkupEur);
  const tax = getTaxTreatment(subtotalNetEur, tariffSettings.vatTreatment);

  return {
    isReady: true,
    validationErrors: [],
    estimatedDirectCostEur: directCostEur,
    riskReserveEur,
    recommendedNetPriceEur: subtotalNetEur,
    vatTreatment: tariffSettings.vatTreatment,
    vatEur: tax.vatEur,
    totalGrossEur: tax.totalGrossEur,
    taxNote: tax.taxNote,
    priceBreakdown: {
      labourCostEur,
      vehicleCostEur,
      allocatedFixedCostsEur,
      consumablesCostEur,
      temperatureControlCostEur,
      extraBoxHandlingCostEur,
      additionalJobCostsEur: additionalJobCost,
      directCostEur,
      riskReserveEur,
      costIncludingReserveEur,
      targetGrossMarginPercent: tariffSettings.targetGrossMarginPercent,
      marginAllowanceEur: money(baseNetPriceEur - costIncludingReserveEur),
      baseNetPriceEur,
      expressMarkupPercent,
      expressMarkupEur,
      weekendMarkupPercent,
      weekendMarkupEur,
      holidayMarkupPercent,
      holidayMarkupEur,
      holidayName: holidayInfo.name,
      subtotalNetEur,
      vatRatePercent: tax.vatRatePercent,
      vatEur: tax.vatEur,
      totalGrossEur: tax.totalGrossEur,
    },
  };
}

/** Customer contract rates are not configured. This intentionally stays empty. */
export const SAMPLE_CONTRACTS: [] = [];

export function calculateOrderPrice(): never {
  throw new Error('No signed customer pricing contract exists. Do not select or assume a sample contract.');
}

export function generateMonthlyInvoice(): never {
  throw new Error('Customer invoices are disabled until a real signed contract, verified shipment records and tax configuration exist.');
}

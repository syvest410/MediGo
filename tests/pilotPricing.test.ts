import { describe, expect, it } from 'vitest';
import {
  calculateDynamicOrderTariff,
  calculateOrderPrice,
  checkGermanPublicHoliday,
  DEFAULT_TARIFF_SETTINGS,
  generateMonthlyInvoice,
  SAMPLE_CONTRACTS,
} from '../src/lib/billingEngine';

describe('Wiesbaden pilot cost-plus pricing', () => {
  it('calculates direct cost, reserve and net price without inventing VAT treatment', () => {
    const quote = calculateDynamicOrderTariff({
      distanceKm: 30,
      workingHours: 1.5,
      specimenBoxCount: 1,
      isTemperatureControlled: true,
      pickupDate: '2026-12-07',
    });

    expect(quote.isReady).toBe(true);
    expect(quote.estimatedDirectCostEur).toBe(96.5);
    expect(quote.riskReserveEur).toBe(9.65);
    expect(quote.recommendedNetPriceEur).toBe(124.88);
    expect(quote.vatTreatment).toBe('UNCONFIRMED');
    expect(quote.vatEur).toBeNull();
    expect(quote.totalGrossEur).toBeNull();
    expect(quote.priceBreakdown?.labourCostEur).toBe(52.5);
    expect(quote.priceBreakdown?.vehicleCostEur).toBe(15);
    expect(quote.priceBreakdown?.allocatedFixedCostsEur).toBe(15);
    expect(quote.priceBreakdown?.marginAllowanceEur).toBe(18.73);
  });

  it('adds documented parking, toll or external-handling costs to the price base', () => {
    const quote = calculateDynamicOrderTariff({
      distanceKm: 30,
      workingHours: 1.5,
      specimenBoxCount: 1,
      isTemperatureControlled: true,
      pickupDate: '2026-12-07',
      additionalJobCostsEur: 12.5,
    });

    expect(quote.isReady).toBe(true);
    expect(quote.estimatedDirectCostEur).toBe(109);
    expect(quote.priceBreakdown?.additionalJobCostsEur).toBe(12.5);
    expect(quote.recommendedNetPriceEur).toBe(141.06);
  });

  it('rejects negative job-specific extra costs instead of hiding them', () => {
    const quote = calculateDynamicOrderTariff({
      distanceKm: 30,
      workingHours: 1.5,
      additionalJobCostsEur: -1,
    });
    expect(quote.isReady).toBe(false);
    expect(quote.validationErrors).toContain('Additional job-specific costs must be a non-negative amount in EUR.');
  });

  it('requires measured kilometres and working hours instead of substituting averages', () => {
    const quote = calculateDynamicOrderTariff({
      distanceKm: 0,
      workingHours: 0,
    });

    expect(quote.isReady).toBe(false);
    expect(quote.estimatedDirectCostEur).toBeNull();
    expect(quote.recommendedNetPriceEur).toBeNull();
    expect(quote.validationErrors).toHaveLength(2);
  });

  it('applies weekend and holiday markups as commercial assumptions', () => {
    const weekend = calculateDynamicOrderTariff({
      distanceKm: 30,
      workingHours: 1.5,
      pickupDate: '2026-12-06',
    });
    expect(weekend.priceBreakdown?.weekendMarkupPercent).toBe(50);
    expect(weekend.priceBreakdown?.weekendMarkupEur).toBe(62.44);
    expect(weekend.recommendedNetPriceEur).toBe(187.32);

    const holiday = calculateDynamicOrderTariff({
      distanceKm: 30,
      workingHours: 1.5,
      pickupDate: '2026-06-04',
    });
    expect(holiday.priceBreakdown?.holidayMarkupPercent).toBe(100);
    expect(holiday.priceBreakdown?.holidayName).toBe('Fronleichnam');
  });

  it('calculates VAT only after an explicit tax treatment is selected', () => {
    const standardVat = calculateDynamicOrderTariff({
      distanceKm: 30,
      workingHours: 1.5,
      isTemperatureControlled: true,
      pickupDate: '2026-12-07',
    }, { ...DEFAULT_TARIFF_SETTINGS, vatTreatment: 'STANDARD_19' });

    expect(standardVat.recommendedNetPriceEur).toBe(124.88);
    expect(standardVat.vatEur).toBe(23.73);
    expect(standardVat.totalGrossEur).toBe(148.61);

    const smallBusiness = calculateDynamicOrderTariff({
      distanceKm: 30,
      workingHours: 1.5,
      isTemperatureControlled: true,
      pickupDate: '2026-12-07',
    }, { ...DEFAULT_TARIFF_SETTINGS, vatTreatment: 'KLEINUNTERNEHMER' });

    expect(smallBusiness.vatEur).toBe(0);
    expect(smallBusiness.totalGrossEur).toBe(124.88);
    expect(smallBusiness.taxNote).toContain('§ 19 UStG');
  });

  it('recognises Hesse public holidays with the Hesse-specific calendar', () => {
    expect(checkGermanPublicHoliday('2026-06-04', 'HE')).toMatchObject({
      isHoliday: true,
      name: 'Fronleichnam',
    });
    expect(checkGermanPublicHoliday('2026-06-04', 'NI').isHoliday).toBe(false);
  });

  it('does not expose sample customer contracts or generate assumed invoices', () => {
    expect(SAMPLE_CONTRACTS).toHaveLength(0);
    expect(() => calculateOrderPrice()).toThrow(/No signed customer pricing contract exists/);
    expect(() => generateMonthlyInvoice()).toThrow(/Customer invoices are disabled/);
  });
});

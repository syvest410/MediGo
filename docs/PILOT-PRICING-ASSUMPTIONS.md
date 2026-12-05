# Internal pricing model — Wiesbaden pilot

**Status:** planning worksheet only. Not a customer tariff, market benchmark, accepted order price, contract, invoice or promise of service.

## Calculation model

For one direct B2B courier run, calculate a fully loaded cost base:

`direct cost = owner working time + total vehicle kilometres + allocated monthly overhead + supplies + temperature-control allowance + additional-box handling + job-specific extra costs`

Then:

`cost including reserve = direct cost × (1 + risk reserve %)`

`required net price = max(minimum net price, cost including reserve ÷ (1 − target gross margin %))`

Any express, weekend or public-holiday markups are then applied as **commercial assumptions**, not statutory entitlements.

**Distance** must include the complete vehicle work: loaded outbound distance plus any empty return, repositioning or depot leg attributable to the job.

**Working time** must include dispatch/admin, driving, loading/pickup, waiting, handover, and job close-out. A one-way map distance or pure driving time will understate cost.

## Worked example using the current software defaults

Inputs:
- 30 total vehicle km, including empty return/repositioning
- 1.5 total working hours
- 1 specimen box
- temperature-control cost allowance included
- €0.00 job-specific extra costs in this example
- weekday, no express surcharge

Current illustrative cost assumptions (replace with actual quotations and observed data):
- owner labour allocation: €35/hour
- vehicle running-cost allocation: €0.50/km
- monthly fixed overhead: €600 across 40 billable jobs
- supplies/handling: €6/job
- temperature-control allowance: €8/job
- job-specific costs (parking/tolls/external handling): €0 for this example only
- risk reserve: 10%
- target gross margin: 15%
- minimum net price: €75
- VAT treatment: unconfirmed

Calculation:

| Component | Amount |
|---|---:|
| Owner labour (1.5 × €35) | €52.50 |
| Vehicle (30 × €0.50) | €15.00 |
| Allocated fixed overhead (€600 ÷ 40) | €15.00 |
| Supplies / handling | €6.00 |
| Temperature-control allowance | €8.00 |
| Job-specific extras (parking/tolls/other) | €0.00 |
| **Estimated direct cost** | **€96.50** |
| Risk reserve (10%) | €9.65 |
| Cost including reserve | €106.15 |
| Required net price (€106.15 ÷ 0.85) | €124.88 |
| VAT | **Not calculated** |
| Total gross price | **Not calculated** |

The owner labour figure is an internal cost/opportunity-cost assumption, not promised take-home pay or a payroll salary. Enter all delivery and job administration time; separately include non-job sales/admin and owner social-protection provisions in the business plan so they are not silently omitted. The 40 billable jobs/month value is only the illustrative denominator for the overhead example, not a sales forecast or contracted volume. Recalculate using a conservative volume until repeat work is actually agreed.

The risk reserve is a pricing buffer only. It is not insurance, a legal liability limit, a transport authorisation or a substitute for equipment and handling controls.

The 15% gross margin is a fraction of the selling price, not a 15% markup on cost. With these assumptions, the net planning figure is €124.88. It is not a market-backed tariff. It may still be too low or high after real insurance, vehicle depreciation/lease, parking, fuel, equipment calibration, packaging, cleaning, training, accounting, payment fees, downtime, tax and non-billable time are included.

## Validate before presenting any quote

1. Obtain real vehicle cost figures: fuel/energy, maintenance, tyres, depreciation/lease, insurance, tax, parking and downtime.
2. Price the required insurance for the actual cargo, activity, territory and custody responsibilities.
3. Obtain written costs for qualified packaging, temperature-control containers, calibration, loggers, cleaning, PPE and replacement equipment.
4. Measure actual round-trip kilometres and door-to-door staff hours on a lawful dry-run route without real specimens.
5. Calculate realistic billable jobs/month. Do not divide fixed costs by a hoped-for volume; use a conservative route pilot and include unpaid sales/admin time.
6. Confirm who classifies, packages, marks, documents and releases each consignment; do not assume all specimens can be carried under P650.
7. Confirm whether the business is standard VAT-taxable or qualifies for §19 UStG. For an ongoing business, the law tests prior-calendar-year turnover (not more than €25,000) and current-calendar-year turnover (not more than €100,000). In the year the business activity is commenced, the special commencement-year threshold is generally €25,000; the €100,000 threshold does not replace it in that first year. The total-turnover calculation, other business activity and any prior registration/election matter. Leave VAT unconfirmed until a tax adviser verifies actual eligibility and invoice wording.
8. Only after these checks, prepare a written pilot offer with scope, excluded goods, service hours, route/time window, wait-time rules, surcharge rules, liability/insurance, cancellation, invoicing and payment terms.

## Market validation — no assumed benchmark

Do not use the example above as a market price. Public courier prices often bundle different vehicle classes, response times, waiting-time rules, packaging, temperature control and liability. The previous draft references to individual advertised prices are not verified current quotes and have been removed.

Before agreeing a pilot rate, request at least three written, comparable B2B quotations for the same route basket and service scope. Record:
- pickup and delivery postcodes and total vehicle kilometres (including empty return),
- service window and response time,
- waiting-time allowance and subsequent waiting fee,
- packaging and temperature equipment included or excluded,
- cargo restrictions and responsibility for classification/packaging,
- insurance scope and liability limits,
- weekend/night/holiday charges, cancellations and failed pickup,
- net price, VAT treatment and any minimum order or monthly retainer.

Do not imply that a competitor's public rate proves the market will accept the MediGo calculation.

**Decision rule:** no automatic pricing for a route until its full vehicle kilometres, work time, handling conditions, job-specific extra costs and tax treatment have been verified. No sample customer contracts or invoice generation are enabled.

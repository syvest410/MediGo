# Internal pricing model — Wiesbaden pilot

**Status:** planning worksheet only. Not a customer tariff, market benchmark, accepted order price, contract, invoice or promise of service.

## Calculation model

For one direct B2B courier run, calculate a fully loaded cost base:

`direct cost = owner working time + total vehicle kilometres + allocated monthly overhead + supplies + temperature-control allowance + additional-box handling`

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
- weekday, no express surcharge

Current illustrative cost assumptions (replace with actual quotations and observed data):
- owner labour allocation: €35/hour
- vehicle running-cost allocation: €0.50/km
- monthly fixed overhead: €600 across 40 billable jobs
- supplies/handling: €6/job
- temperature-control allowance: €8/job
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
| **Estimated direct cost** | **€96.50** |
| Risk reserve (10%) | €9.65 |
| Cost including reserve | €106.15 |
| Required net price (€106.15 ÷ 0.85) | €124.88 |
| VAT | **Not calculated** |
| Total gross price | **Not calculated** |

The 15% gross margin is a fraction of the selling price, not a 15% markup on cost. With these assumptions, the net planning figure is €124.88. It is not a market-backed tariff. It may still be too low or high after real insurance, vehicle depreciation/lease, parking, fuel, equipment calibration, packaging, cleaning, training, accounting, payment fees, downtime, tax and non-billable time are included.

## Validate before presenting any quote

1. Obtain real vehicle cost figures: fuel/energy, maintenance, tyres, depreciation/lease, insurance, tax, parking and downtime.
2. Price the required insurance for the actual cargo, activity, territory and custody responsibilities.
3. Obtain written costs for qualified packaging, temperature-control containers, calibration, loggers, cleaning, PPE and replacement equipment.
4. Measure actual round-trip kilometres and door-to-door staff hours on a lawful dry-run route without real specimens.
5. Calculate realistic billable jobs/month. Do not divide fixed costs by a hoped-for volume; use a conservative route pilot and include unpaid sales/admin time.
6. Confirm who classifies, packages, marks, documents and releases each consignment; do not assume all specimens can be carried under P650.
7. Confirm whether the business is standard VAT-taxable or qualifies for §19 UStG. Leave VAT unconfirmed until a tax adviser verifies actual eligibility and the planned year’s turnover.
8. Only after these checks, prepare a written pilot offer with scope, excluded goods, service hours, route/time window, wait-time rules, surcharge rules, liability/insurance, cancellation, invoicing and payment terms.

## Public price references — context only

These published offers are not like-for-like: they may use different vehicle classes, route definitions, temperature capabilities, response times, waiting-time rules and insurance. They should not be treated as a general market average or a recommendation for MediGo.

- Wanderfalke Kurier publishes direct-run examples from Wiesbaden: around €154.88 net for a 12 km Wiesbaden–Taunusstein route and around €156.86 net for a 14 km Wiesbaden–Mainz route (page marked 26 September 2026). Verify the live price page and conditions before relying on it: https://wanderfalke-kurier.de/kurierdienst/wiesbaden
- KurierPoint in Kronberg describes laboratory/specimen direct transports and invites route-based enquiries, but does not publish an equivalent fixed price: https://www.kurierpoint.de/dienstleistunge/proben-transporte
- Logisticoo describes broader medical-transport benchmarks of about €1.10/km for a Sprinter, €1.45/km for a 7.5 t vehicle and €1.95/km for a full truck (±15%), plus cooling, night/weekend and other supplements. Its example of a refrigerated Berlin–Leipzig run is a longer, different vehicle/service case; not a Wiesbaden local-courier comparator: https://www.logisticoo.com/transportloesungen/medizintransport

**Decision rule:** no automatic pricing for a route until its full vehicle kilometres, work time, handling conditions and tax treatment have been verified. No sample customer contracts or invoice generation are enabled.

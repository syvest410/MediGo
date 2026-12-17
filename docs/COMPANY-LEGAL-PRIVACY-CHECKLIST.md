# Company, Impressum and privacy completion checklist — Wiesbaden pilot

**Status: internal preparation guide only. This file is not legal advice and does not complete the public Impressum or Datenschutzhinweise.** Do not invent or infer the operator, address, legal form, tax registration, authority approvals, data centres, contracts or certificates.

## 1. Complete the company profile from real records

Edit `src/config/company.ts` only after you have the underlying documents and have verified the values.

| Profile fields | Evidence to use |
|---|---|
| `name`, `legalForm`, `representatives` | Actual registration / trade registration, and the correct legal name of the operator |
| `address.street/zip/city` | Actual establishment address at which the operator is legally established; do not use the planned Wiesbaden operating base unless it is genuinely the registered/establishment address |
| `contact.email`, `contact.phone` | Working business contact channels which are monitored and allow direct communication |
| `register.court/number` | Only if an applicable register entry actually exists |
| `vatId`, `wirtschaftId` | Only identifiers actually assigned to this operator |
| `supervisoryAuthority` | Only if the actual service is subject to a competent approval/supervisory authority |
| `dataProtectionOfficer` | Only the person appointed or legally required; first assess whether an appointment is required |
| `dataProcessors` | Actual provider, project/region, subprocessors, contract status and any third-country transfer safeguards |
| `heldCertificates` | Only certificates actually held, with issuer, number and validity |

The planned operating area remains **Wiesbaden, Hessen**. This is not a legal address, proof of registration, an approval or a live-service area.

## 2. Impressum review

For a commercial digital service, § 5 DDG requires applicable provider information to be easy to recognise, directly accessible and continuously available. It includes the operator's name and establishment address, a means for rapid electronic contact including email, approval authority where the activity requires approval, register and number if entered, professional/c chamber information where a regulated profession applies, and the VAT ID or Wirtschafts-ID if held. Legal-entity details apply where relevant. Check the current law and actual entity form rather than publishing every field automatically.

Official text: https://www.gesetze-im-internet.de/ddg/__5.html

Do not publish the current page as a completed Impressum while it displays the pre-launch warning and missing operator details. The current component deliberately says it is only a draft.

## 3. Datenschutzhinweise — map real processing before writing the final notice

Prepare one row per actual processing activity. Do not copy generic legal bases across every feature.

| Processing activity to assess | Information to establish before launch |
|---|---|
| Website hosting and security logs | Exact hosting project/region, logs, recipients, retention, access and provider terms |
| B2B enquiry form | Data fields, purpose, legal basis, required/optional fields, response process, recipients and deletion rules |
| Named prospect/contact research | Data source and collection date, data categories, purpose, legal basis, transparency timing, objection/suppression handling |
| User accounts and authentication | Account fields, security logs, role permissions, session/cookie data, deletion and retention |
| Customer/clinic/lab records | Controller/processor roles, data minimisation, user access, contracts, retention and deletion |
| Shipment / specimen workflows | Whether health data or other Art. 9 data is involved, sender/controller responsibilities, specific Art. 9 condition, Art. 28 contracts, security controls and DPIA assessment |
| Email / invoices | Provider, recipient data, invoice data, transfers, retention, failed-delivery logs and access controls |

### Direct collection — Art. 13 GDPR

For each form or direct collection, the final notice and form flow must identify the controller and any DPO, purposes and legal bases, legitimate interests where used, recipients, transfers, retention criteria, rights and complaint route. It must explain whether a field is mandatory or voluntary and the consequences of not providing it. Include a meaningful description of automated decision-making/profiling where applicable.

### Data from other sources — Art. 14 GDPR

If named people are identified from institution websites, public directories or another source, document the exact source and collection date. Public availability is not a general permission for arbitrary reuse. Give the required Art. 14 information within the statutory time, generally no later than one month, and no later than the first communication or first disclosure where those occur earlier, unless a specific statutory exception applies. Record the source, applicable exception analysis, notice date and any objection.

Official GDPR text: https://eur-lex.europa.eu/eli/reg/2016/679/oj?locale=de

### B2B direct marketing — separate UWG check

Do not infer that a business email address published by a hospital, laboratory or care home can receive cold advertising. Under § 7(2) No. 2 UWG, advertising by email generally requires prior express consent, including in B2B, subject to the narrow existing-customer exception in § 7(3). A B2B marketing call requires at least a factually supportable presumed consent. A GDPR legitimate-interest assessment does not replace the channel-specific UWG requirement. Record consent, the factual basis for any presumed consent, objections and suppression.

Official text: https://www.gesetze-im-internet.de/uwg_2004/__7.html

### Cookies, browser storage and providers

Audit every cookie and local/device storage key actually used. Apply § 25 TDDDG where information is stored on or accessed from a user's terminal equipment; distinguish the narrow strictly necessary exception from optional analytics/advertising. Do not assume the absence of a cookie banner is lawful without reviewing the deployed functionality.

Verify the actual Vercel and Supabase project regions, subprocessors, access/support locations, backup/log locations, controller/processor roles, signed Art. 28 terms, and transfer safeguards before describing them as recipients or processors in a final notice. A source-code integration does not prove a contract or a European storage location.

## 4. Release gate

Before public business solicitation or live shipment use:

- Complete the company profile from real records and remove the pre-launch state only after the actual business is ready to operate.
- Have a German lawyer or qualified privacy adviser review the Impressum, Art. 13/14 notices, channel-specific marketing process, data-processing agreements, retention schedule and any DPIA requirement.
- Verify every processor, subprocessor, system log, backup, email provider, cookie and local-storage use.
- Do not enter patient or specimen data in this prototype. The production shipment endpoints remain locked in code.
- Confirm transport scope, insurance, operational procedures and the legal responsibilities of sender, carrier and recipient separately from website privacy compliance.

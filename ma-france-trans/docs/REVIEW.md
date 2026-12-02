# MA France Trans — review and delivery 2.2

## Owner dashboard and development workspace — 2 December 2026

The default `#dashboard` is a read-only owner overview of recorded return trips, outstanding receivables, decision files and recent dated results. It contains no entry forms, task-creation prompts or links that open record editors. `#workbench` is the development workspace for entering data, following up work and maintaining the planning tools. All earlier routes remain available there, including the detailed activity report at `#activity`. This is a presentation distinction, not authenticated access control. See [the user-experience notes](UX-20261202.md).

Arabic interface copy and built-in templates were reviewed for simple formal Arabic with familiar Moroccan business vocabulary. Customer, competitor, prospect and commercial pages were included. See [the terminology notes](ARABIC-20261202.md). Examples remain separate from actual operating results; this update does not activate a backend or automatic external actions.

## Planning tools added on 2 December 2026

The expansion, return-map and governance tools are implemented for data entry over time, with removable sourced examples. See [the planning-tools release notes](PLANNING-TOOLS-20261202.md) for routes, data storage, backup compatibility and evidence boundaries. Existing operating data is preserved.

## Original marketing objective
Execute and track a 90-day marketing plan to win profitable return loads from Barcelona to Morocco. Madrid is a gated expansion decision; France follows confirmed capacity and owner approval. Operational and financial records support this objective. Targets are proposals, not actual results.

## Implemented
- Read-only owner home, with the prior marketing and activity tools retained in the development workspace: 13 weekly action groups, 19 plan tasks plus two ongoing operations tasks; adjustable owners, dates, status and completion evidence.
- Hassan oversees priorities and commercial decisions; Faiza prioritizes drivers and vehicle availability, with approved time for prospecting; Saadia maintains financial follow-up.
- Extended prospects, dated contact history and quotes; editable multilingual copy. No automatic outreach or invented company contacts.
- Extended return-trip details, status and completion dates, load and equipment fields, total/empty distance, quote and booking references.
- Trip-linked invoices and expenses, partial payments, balances and separate EUR/MAD calculations. Margin is recorded revenue minus recorded expenses, before tax; incomplete costs are provisional. This is not certified accounting or audited net profit.
- Rolling 7/30-day activity comparisons, distinct companies contacted, outcomes, sent quotes and won clients based on recorded dates. Undated legacy data is not assigned fabricated dates.
- Recoverable deletion, local snapshots (up to five), validated JSON imports, local action history and conflict refusal when another tab changed saved data.
- Arabic RTL, French, Spanish and English; language changes preserve recorded data and copy drafts.

## Not activated
No central database, authentication, enforced per-user permissions, secure server audit, cross-device sync or remote backup. Declared editor names and approval statuses are records only, not authenticated authorization. Local snapshots share the same device failure risks as the primary data. noindex is not access control. Do not treat this release as a secure shared production system.

Backend activation requires an identified company-owned Firebase project, authorized management access, the three users' email addresses, an approved permission matrix and a selected backup/recovery policy. No passwords are requested. Security rules, identities, cross-device conflicts, backups and restores must be tested before group production use.

The commercial page is published at commercial/index.html with its existing noindex setting. The team confirmed international refrigerated road transport, the company logo and its contact details on 30 November 2026. Visitors can copy their quote request and send it to the published email address. The form itself does not transmit it. 

## Verification
Automated: domain.test.cjs (currency separation, partial payments, trip margin, distinct contacts, period boundaries, dates/IDs/numbers); render.test.cjs (44 localized views, 13 former clients, Sendatrack settings link, initial 21 tasks); storage.test.cjs (save, soft delete/restore, valid and invalid imports, snapshots, rollback and conflicting tab writes).
Browser: prospect creation, contact activity, sent quote, linked invoice and partial payment (2000 EUR invoice, 500 paid, 1500 outstanding); reload persistence; Arabic weekly plan and language switching; desktop dashboard focus and collapsed supporting finance.
No claim of exhaustive device coverage or backend/security verification. Cloud, multi-account and remote restore tests remain pending. QA records are browser-local and are not included in repository data.

## Design references
Organizational concepts informed by Frappe CRM, Atomic CRM and Plane. No application source from those repositories was integrated, and no claim of endorsement or accreditation is made. The company and Azura logos are supplied originals. Saadia and Faiza confirmed the Azura Group TMS portal (DISMA International, Perpignan) is used by MA France Trans as a transport service provider. On 1 December 2026 the team confirmed [Sendatrack](https://sendatrack.com) as its internal system for team management, invoicing and transport operations.

The commercial page (`commercial/#clients`) and the dashboard (`#clients`) use the same 13 former-client references supplied on 1 December in `Liste des sociétés -logo.xlsx`. The worksheet anchors identify the companies’ original references. Sources on the cards document the subsequent logo review. JCL, IDYAS and MTS Madrid now use published company marks. SUN NATURE has an unavailable label because the supplied image contains template text. The displayed spelling ROUND TRIP LOGISTICS matches its logo (worksheet: LOGICTICS). The logo supplied for Atlantic blue berries maroc is identified as the parent group’s mark, with the corporate source on the client card. The references are independent of the prospect and sales records.

No unconfirmed fleet, certification, insurance or route claims are published.

The Arabic/French prospect directory at `prospects/` links each of 30 organizations to its published activity, logo source and comparable customer. Direction filters retain the original numbers. Published routes and product origins are distinguished from suggested pickups and opportunities. No share of a customer's freight has been assumed.


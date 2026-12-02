# MA France Trans — planning tools, 2 December 2026

## Release scope

The user authorized implementation and publication on the existing GitHub Pages platform. The tools are available for immediate use; operational data can be entered later. This release does not depend on obtaining truck prices, bank offers, client contracts or delegation documents first.

New routes:

- `#return-planner`: geographic route planning, animation, editable stops/dates and source-backed return options.
- `#investment`: editable expansion scenarios and company/owner cash-flow calculations.
- `#governance`: editable decision register, decision conditions and delegation matrix.

The existing return registry, invoices, payments, client references and commercial pages remain available. Contextual navigation connects the new tools to returns, finance and the team.

## Examples and evidence

Sample plans and decisions are visibly marked. Their corridor or operating model is tied to a published source or to the user's stated planning scenario. Training dates are marked as illustrative; sources do not imply an actual dated order, available load, confirmed booking or GPS trace. Editing an example can create a user-owned plan. Bulk example deletion excludes user records and persists across reloads. Examples can be restored intentionally through the tool.

Investment reference: the published JANOU TRANSPORT case describes a package of 10 refrigerated semitrailers and 10 refrigeration units, financed by Sogelease, with a total project investment of EUR 533,000. This is a historical reference, not a current supplier offer, tractor price or MA France Trans financing plan. Unpublished bank terms and operating economics stay blank. Missing numeric inputs are distinct from an explicitly entered zero.

Return references include Transuniverse consolidation through Wondelgem and Paris or Valence in France, Attrans advertised controlled-temperature full/part/groupage service and its published Breda address, DFDS unaccompanied units on Algeciras–Tanger Med, and the GNV Sète–Tanger Med published tariff. Source cards distinguish published services, historical cases, company information, tariff dates and proposed operating steps. The Spain–Morocco agreement and EU cabotage guidance are linked. Geographic connections do not establish transport rights or truck-safe road navigation.

## Data and recovery

Existing operating data continues to use `maft_dashboard_v2` and its existing validation. New datasets use separate, versioned keys:

- `maft_return_planner_v1`
- `maft_investment_v1`
- `maft_governance_v1`

The unified export uses `format: "maft-workspace"`, `version: 3` and includes all four datasets. Legacy v2 operating backups remain importable. A unified import validates every component before writing and stores a complete pre-import recovery copy under `maft_workspace_restore_v1`. If a component write fails, the tools attempt rollback. Existing operating data retains its cross-tab conflict checks.

Data entered in these tools is saved in the visitor's browser. It is not committed to the public repository or automatically sent to a server. Export/import supports device transfer and later assisted updates. This release does not create shared accounts or centrally enforced approval permissions. Decision and approval states are user-maintained records; legal signature authority and bank permissions depend on company documents and actual delegations.

## Integration

`workspace-tools.js` supplies navigation, contextual links, module mounting and unified backup without changing the existing operating schema. The index loads the three planning modules before `init.js`. Query parameter `?lang=ar` (also `fr`, `en`, `es`) selects a language when sharing a deep link.

Sendatrack is recorded as the company's existing internal transport and invoicing system, based on the team's confirmation in `REVIEW.md`. No Sendatrack API, GPS, freight-exchange membership or account connection is implied by this release. Future import adapters can reuse this release's versioned data structures.

## Verification

The existing pure-domain, four-language rendering and operating storage regression tests are retained. New module tests check calculation/data invariants, example handling and schema validation; `tests/workspace.test.cjs` exercises all script loading, four-language integration, complete backups and legacy-data compatibility. Final publication verification is recorded in the release commit and delivery message. No claim of exhaustive device coverage or authenticated multi-user enforcement is made.

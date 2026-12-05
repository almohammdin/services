# MA France Trans — Digital presence review plan

Published route: https://almohammdin.github.io/services/ma-france-trans/presence/

This is the bilingual management review plan, not the proposed public corporate website and not evidence that any account, domain, subscription, content publication or inquiry has been executed. Arabic is the default. `?lang=fr` opens the French edition. Both editions use the same structured content; switching replaces all interface text, draft selections, attributes and text alternatives. Arabic draft tabs are available in the Arabic edition; they are omitted from the French edition so its interface and draft previews contain no Arabic remnants.

## Files and operation

- `index.html`: review notice, metadata, header and entry point.
- `app.js`: seven-section reading order, platform previews, language tabs, sources, local review checklist and calculator UI.
- `data.js`: independently edited Arabic/French content, multilingual communication drafts and original source URLs.
- `style.css`: responsive RTL/LTR layout, local typefaces, road pattern and decorative truck treatment.
- `calculator.mjs`: incremental return-load economics in MAD, with centime arithmetic and input validation.
- `calculator.test.mjs`: reference case, rounding, loss, break-even and invalid input checks. Run `node --test ma-france-trans/presence/calculator.test.mjs` from the repository root.
- `assets/brands.json`: provenance and filenames for locally stored official logos. All brands appearing in the plan have local official marks; the manifest records the official page and asset URL. TM Fret and Le Matin marks are exact crops from their publishers’ brochures, with crop coordinates recorded. Text-only drafts remain suitable for copying.
- `assets/truck-line.svg`: original decorative outline drawing, not an operational photograph.
- Fonts are reused from `../../assets/hatta/fonts/` without external font requests.

## Supplied images

The five supplied truck photographs were converted to JPEG without changing their subjects. Existing blurred registration plates remain as provided. Photo 19 is the main proposed cover, 18 is an alternative, 10 illustrates temperature-controlled transport, 09 the website and return freight, and 21 the branded truck. The official horizontal logo is retained in `logo-officiel.jpeg`. `profile-square.png` contains the original MA symbol extracted from that official file and centered on white; it is not the unapproved alternate logo. The alternate file appears only in the identity review panel. Photos 02, 07, 16 and 17 are not used; 12, 13, 14 and 20 are not present.

## Scope and review

The dashboard retains its IPO link and presence link. The IPO study header now also links to this plan, with a localized label and French language parameter. The parent page version and link stylesheet query version are `20261205-review1`; the dashboard's data and study content are not altered.

The checklist stores review marks in this browser only under `maft-presence-review-v1`. It makes no network submissions and is not an approval system. The calculator uses hypothetical values: subscription 1,000 DH, follow-up 500 DH, revenue 8,000 DH, incremental cost 5,000 DH and three additional loads, producing a hypothetical net effect of 7,500 DH. It measures an additional load on a return journey that would happen anyway.

RDAP checks on 5 December 2026 returned HTTP 404 (not found) for both proposed .com names. This is not a reservation. .ma availability, platform handles, TM Fret activity, Moroccan entity admission and specified field limits remain review items. All estimates are proposals, subject to the stated operating assumptions.

## Validation

- Eight calculator checks passed, including a zero or negative margin, no loads, upward whole-load break-even, invalid input and centime precision.
- Render checks cover seven sections, twelve platform cards plus five freight cards, thirty-three source entries, unique IDs and working in-page anchors.
- The published page was exercised at 1440 × 1000 and 390 × 844. French visible text and accessible labels contained no Arabic remnants, including after switching draft languages. The calculator and local review counter were exercised and reset. No page JavaScript errors or broken loaded images were observed.
- Dashboard-to-plan and plan-to-dashboard navigation worked on desktop and mobile. The existing IPO study link remained present.
- Source URLs were checked. Expected RDAP 404 responses mean the names were not found. Some providers restrict automated requests; their sources were also read through the web research service. Platform eligibility and field-limit caveats remain explicit in the plan.

## Complete added-file list

- `ma-france-trans/presence/README.md`
- `ma-france-trans/presence/app.js`
- `ma-france-trans/presence/assets/brand-afnic.svg`
- `ma-france-trans/presence/assets/brand-charika.png`
- `ma-france-trans/presence/assets/brand-datareportal.png`
- `ma-france-trans/presence/assets/brand-eurid.svg`
- `ma-france-trans/presence/assets/brand-facebook.png`
- `ma-france-trans/presence/assets/brand-google.svg`
- `ma-france-trans/presence/assets/brand-instagram.png`
- `ma-france-trans/presence/assets/brand-linkedin.png`
- `ma-france-trans/presence/assets/brand-teleroute.png`
- `ma-france-trans/presence/assets/brand-tiktok.png`
- `ma-france-trans/presence/assets/brand-timocom.svg`
- `ma-france-trans/presence/assets/brand-trans-eu.png`
- `ma-france-trans/presence/assets/brand-whatsapp.svg`
- `ma-france-trans/presence/assets/brand-wtransnet.png`
- `ma-france-trans/presence/assets/brand-youtube.svg`
- `ma-france-trans/presence/assets/brands.json`
- `ma-france-trans/presence/assets/logo-alternatif-15.jpeg`
- `ma-france-trans/presence/assets/logo-officiel.jpeg`
- `ma-france-trans/presence/assets/photo-09.jpg`
- `ma-france-trans/presence/assets/photo-10.jpg`
- `ma-france-trans/presence/assets/photo-18.jpg`
- `ma-france-trans/presence/assets/photo-19.jpg`
- `ma-france-trans/presence/assets/photo-21.jpg`
- `ma-france-trans/presence/assets/profile-square.png`
- `ma-france-trans/presence/assets/truck-line.svg`
- `ma-france-trans/presence/calculator.mjs`
- `ma-france-trans/presence/calculator.test.mjs`
- `ma-france-trans/presence/data.js`
- `ma-france-trans/presence/index.html`
- `ma-france-trans/presence/style.css`

## Modified files

- `ma-france-trans/index.html`
- `ma-france-trans/ipo/link.css`

## Review corrections — 5 December 2026

The two primary site colors are `#061f56` and `#173d90`. `#C02818` is a secondary accent reflecting the red in the supplied official company mark, not an alternative primary color. Numeric specifications and mixed-text image dimensions are isolated left to right in both editions. Unconfirmed items consistently use «يُؤكد عند الإنشاء» (French: «à confirmer à la création»); written admission is still required before payment to a freight exchange.

Official marks were added for Telecontact, Kompass Maroc, Europages, TM Fret, Tanger Med, Verisign, ANRT / Registre .ma, Meta, Le Matin, X, Snapchat, Threads, Messenger and GWI. No mark was redrawn.

# DMV Rehearsal Studio — Bookit booking site

Bookit-type (route 2, new vertical) customer-only booking site for a rehearsal
studio for bands in the DMV area. Single self-contained `index.html`, Tier 1
LIVE (Apps Script backend deployed 2026-11-26, Web app Version 1).

- Workspace: `~/workspace/bookit-dmv-rehearsal/`
- Phone-review artifact: `dmv-rehearsal-studio-booking` (web_static)
- Planned live URL (provisional — repo/Pages not connected yet):
  `https://bookit-dmv-rehearsal.pages.dev/`
- Ref prefix: `RS-####`
- Design: Manrope + IBM Plex Mono, warm paper `#FAF7F2`, ink `#171412`,
  brand AND signal both `#E8442E` (amp-light red). Hard-shadow cards,
  no gradients. No-scroll, one question per screen, SharedElementMorph FLIP.

## Rates (REAL — supplied by Basqi 2026-11-21)

In the `RATES` block at the top of the script in `index.html`:

| Plan | Rate | Included |
|---|---|---|
| Hourly | $60/hr, 2-hour minimum (max 5 hrs) | — |
| Day rate | $400/day (max 4 sessions) | 10 hours per day |
| Monthly | $500/month (1 / 3 / 6 months) | 50 hours per month |

- $25 deposit today, paid in addition to the package price, locks in these special rates.
- Balance, the full package price, is due at lease start, December 1st, 2026.
- Total due overall is package price + $25 deposit.
- Savings shown on Day/Monthly vs hourly: Day saves $200 per day
  (10 hrs hourly = $600), Monthly saves $2,500 per month (50 hrs hourly =
  $3,000).

## Change — 2026-11-27 (deposit is additional, hourly capped at 5 hrs)

Brian confirmed for the Square setup: the $25 deposit is ADDITIONAL on top
of the package price, not credited toward it, and hourly variations stop at
5 hours (drop 6-10 hrs). Balance due Dec 1st is the FULL package price.
This supersedes the math in the Nov 21 / Nov 26 QA tables below, which
showed balance as package price minus $25.

| Case | Package price | Deposit today (additional) | Balance Dec 1st | Total due overall |
|---|---|---|---|---|
| (1) Hourly 2 hrs | $120 | $25 | $120 | $145 |
| (2) Hourly 3 hrs | $180 | $25 | $180 | $205 |
| (3) Hourly 4 hrs | $240 | $25 | $240 | $265 |
| (4) Hourly 5 hrs | $300 | $25 | $300 | $325 |
| (5) Day 1 session | $400 | $25 | $400 | $425 |
| (6) Monthly 1 month | $500 | $25 | $500 | $525 |
| (7) Monthly 3 months | $1,500 | $25 | $1,500 | $1,525 |

Site changes in this commit: `RATES.hourlyMax` 10 to 5, `computeEstimate`
balance = package price, total = package price + deposit, estimate big
number is now the total due overall, payload `total` sent to the Sheet is
the total due overall, FAQ / JSON-LD / `llms.txt` deposit wording updated
in all copies, and the Apps Script customer email line updated to match.
The Apps Script file change needs a redeploy (Version 2) before the new
email wording takes effect; the Sheet math needs no redeploy, it comes
from the site payload. Square items to create: Deposit $25, Hourly
2-5 hrs ($120 / $180 / $240 / $300), Day 1-4 ($400 / $800 / $1,200 /
$1,600), Monthly 1/3/6 mo ($500 / $1,500 / $3,000). Items were created
2026-11-27 in Square under Crank Nation Studios. Deposit payment link
https://square.link/u/Fnn4iTde was created the same day and wired into
the site: `CONFIG.DEPOSIT_LINK` holds it, the Confirmation screen has a
"Pay $25 deposit" button that opens it in a new tab (href set from
CONFIG, hidden while the link is still a PASTE_ placeholder), and the
Apps Script customer email includes it. The Apps Script file change
needs a redeploy (Version 2) before the new email wording and link take
effect. Package payment links were created 2026-11-27 in Square under Crank
Nation Studios (one per item, not one per variation, because Square
cannot pin a payment link to one variation; Brian chose the 3-link
approach): Hourly https://square.link/u/1tHF2ZO9, Day Rate
https://square.link/u/qlsRl7dM, Monthly Lease
https://square.link/u/Hn2Ori1A. They are wired into the site in
`CONFIG.PACKAGE_LINKS`, the Confirmation screen has a "Pay package
balance" button that opens the link for the plan booked (shown only
once a live booking is saved, like the deposit button), and the Apps
Script customer email includes the balance link for the plan booked.
That email change also needs the Version 2 redeploy. The customer email is now a full HTML email (Apps Script Version 3): Crank Nation logo at the top, "Your booking is confirmed", a summary table (ref, plan, band, dates, time, band size, gear, location), deposit / balance / total, red "Pay $25 deposit" and dark "Pay package balance" buttons, and the booking summary attached as a PDF built in Apps Script from the same booking data (logo, summary table, totals, pay links). The plain-text body is kept as the fallback. The PDF is built from a temporary Google Doc that is trashed after export; if the PDF build fails, the email still goes out without the attachment. The logo is assets/crank-nation-logo.jpg, hosted on this site so the email and the PDF can both use it.

## Flow

Loader gate (typographic wordmark — no logo supplied, none faked) →
Contact (name, band name, email, phone — email regex validated) →
Plan (Hourly / Day / Monthly) →
Plan details:
- Hourly: hours stepper 2–5 (default 2) + preferred date + start time
  (10:00 AM–10:00 PM)
- Day: day sessions stepper 1–4 + one preferred date per session
  (multi-select) + start time (9:00 AM–2:00 PM)
- Monthly: months 1 / 3 / 6 + preferred start date (Dec 1st default)
→ Band size (2–3 / 4–5 / 6+) → Gear/storage (bring own gear / need backline /
need storage — multi-select, no price impact) → Location preference
(DC / Maryland / Virginia / No preference) → Estimate (itemized, animated
count-up) → Lock ($25 deposit terms) → Confirmation (RS-####, confetti in
signal color, downloadable PNG booking summary 1200x1840).

All date strips open December 1st, 2026 (leases start Dec 1st) and show the
next 14 days. All times America/New_York.

## Ending

Package price + $25 deposit (additional). No card fields on the site. The Lock screen states
the offer terms ($25 today, in addition to the package price, locks the rates; balance is the full package price, due Dec 1st). After confirming, the Confirmation screen shows a "Pay $25 deposit" button and a "Pay package balance" button, each opening its Square payment link in a new tab, and the customer confirmation email (Apps Script) is a full HTML email with the same links plus the booking summary attached as a PDF. The balance button uses the link for the plan the customer booked (Hourly, Day Rate, or Monthly Lease); the buyer picks their hours, days, or months on the Square page, because Square payment links cannot be pinned to one variation. `CONFIG.DEPOSIT_LINK` is https://square.link/u/Fnn4iTde (created 2026-11-27, Square, Crank Nation Studios, DMV Rehearsal Deposit $25 only). When no backend is configured the site is a demo: it plainly says no
payment is taken here and no invoice, email, or text is sent yet, and the
Pay $25 deposit button is hidden, so a demo booking cannot take a real
deposit. With the backend live, the button shows once the booking is saved.

## Backend — Tier 1 (Apps Script, LIVE since 2026-11-26)

Tier 1 chosen 2026-11-21: Google Apps Script + Sheet + Calendar + email.
DEPLOYED 2026-11-26: Web app Version 1, /exec URL
`https://script.google.com/macros/s/AKfycbxrK0F9qFv3IAtPBEFIHcJ_wZ2aRRbbK_CkTq2S8lO15D4pAmyUi2Di7NlsSXGlCMqq/exec`
(verified answering "ok"). `CONFIG.APPS_SCRIPT_URL` in `index.html` holds
that URL, so confirmed bookings POST once to the Sheet and abandoned
sessions save once as leads, and the contact/lock/confirm copy uses the
live wording ("saved to the studio's sheet and a confirmation email is on
its way", lock button "Confirm booking"). The "Is my booking saved?" FAQ
answer (all three copies, byte-identical) and the `<noscript>` line were
updated for go-live the same day; the hourly small print no longer says
"demo booking". Phone-review artifact `dmv-rehearsal-studio-booking` is
v3, byte-identical (SHA-256) to the workspace source.

- Sheet: "DMV Rehearsal Studio — Bookings"
  https://docs.google.com/spreadsheets/d/1MW_NLDK6I6o305PkLO3Jp8_2FOJ3LMoVtrqckAG2_JI/edit
  Tab "Bookings", header row A1:T1 (20 columns, do NOT reorder):
  Timestamp, Ref, Status, Name, Band, Email, Phone, Plan, Hours, Days,
  Months, Dates, Start time, Band size, Gear / Storage, Location, Total,
  Deposit today, Balance due, Savings vs hourly.
- Script: `rehearsal-apps-script.js` (modeled on
  `~/workspace/moovit-studio-demo/studio-apps-script.js`). `doPost` appends
  one row per booking/lead (creates the tab + header row if missing),
  upserts ONE Calendar event per ref (updates in place, never duplicates;
  skipped while `CALENDAR_ID` is `PASTE_` and skipped for monthly leases,
  which have no start time), emails the studio owner on every event and
  the customer on confirmed bookings. `STUDIO_EMAIL` defaults to
  `billionairebriang@gmail.com` (changeable in CONFIG). `doGet` slots
  endpoint returns `{slots: []}` — the front end uses its own slots.
- Page wiring (`index.html`): `CONFIG.APPS_SCRIPT_URL` placeholder
  (`PASTE_APPS_SCRIPT_URL`). On confirm, the booking POSTs once
  (`status: 'confirmed'`, fire-and-forget `fetch` no-cors) and the
  confirm/lock/contact copy switches to "saved to the studio's sheet,
  confirmation email on its way". Abandoned sessions send as
  `status: 'lead'` via `pagehide`/`visibilitychange` beacon — only when
  contact name + email are present, only once, and never after a
  confirmed booking. While the URL still holds `PASTE_`, every send is
  skipped silently and the flow completes locally exactly as before,
  with the original Tier 0 wording ("saved nowhere, emailed nowhere,
  texted nowhere").

### Deploy (done 2026-11-26 — Basqi deployed, verified answering "ok")

1. ~~Open the Sheet above > Extensions > Apps Script.~~ Done.
2. ~~Delete the default Code.gs contents, paste in
   `rehearsal-apps-script.js` in full.~~ Done.
3. ~~Deploy > New deployment > Web app > Execute as: Me >
   Who has access: Anyone > Deploy. Copy the /exec URL.~~ Done — Version 1.
4. ~~Paste the /exec URL into `CONFIG.APPS_SCRIPT_URL` in `index.html`
   (replacing `PASTE_APPS_SCRIPT_URL`).~~ Done 2026-11-26.
5. ~~Re-publish the site (artifact update and/or Pages deploy) — the
   deployed copy is what customers use, so the URL must be in the
   published file, not just the workspace copy.~~ Done — artifact v3,
   byte-identical to the workspace source.
6. LIVE TEST (still to run, through the published artifact only — never
   curl the /exec URL): one clearly fake booking (name "TEST Delete Me",
   band "TEST BAND — DELETE", email test-delete-me@example.com, phone
   555-010-0000, Hourly 2 hours, Dec 1 2026, band 2–3, bring own gear,
   no location preference). Verify the row lands in the Sheet and the
   owner email reaches billionairebriang@gmail.com, then DELETE the test
   row. Status: PENDING as of 2026-11-26 — see the go-live report.
7. Optional: set `CALENDAR_ID` in the script CONFIG to the studio's
   booking calendar so confirmed bookings also create calendar events.

## QA — go-live verified 2026-11-26 (headless Chromium, 390px)

`qa-golive.js` drives the REAL `index.html` (live /exec URL in CONFIG)
with every request to `script.google.com` aborted in the browser, so QA
posted NOTHING to the live Sheet (exactly 1 POST attempt observed and
blocked per confirm):

- All 4 math cases exact ($120 / $400 / $500 / $180 edge), zero page
  errors, no overflow on any screen.
- Live copy verified on all three screens: contact lede "We will confirm
  your booking by email", lock button "Confirm booking" + lock note
  "saved to the studio's sheet", confirm lede "saved to the studio's
  sheet and a confirmation email is on its way". No Tier 0 wording shows.
- `backendConfigured()` live branch confirmed (note: the function lives
  inside the page's IIFE, so it is not reachable as a global — the live
  branch is verified through the visible copy, not a direct call).
- Zero HTML comments in `index.html` and `faq.html` (grep-verified).
- JSON-LD parses as valid JSON in both files; the new "Is my booking
  saved?" answer is byte-identical across all three copies.
- OPEN ITEM from the artifact v3 build: the builder attested the rendered
  page still shows demo wording — that conflicts with this driven QA of
  the byte-identical source. An `artifact.inspect` (repair_authorized:
  false, 2026-11-26) is running to get independent evidence from a driven
  flow of the published artifact before the live test booking.

## QA — verified 2026-11-21 (headless Chromium, 390px)

`qa.js` drives the full flow for all 3 plans, zero page errors, no overflow
on any screen, bad email rejected. `qa-confetti.js` verifies the celebration
fires with motion on. `qa-png.js` verifies the PNG download.

Math cases (all exact under the pre-2026-11-27 math, deposit deducted from balance — SUPERSEDED by the 2026-11-27 change above, kept here as the historical QA record):

| Case | Subtotal | Deposit today | Balance Dec 1st |
|---|---|---|---|
| (1) Hourly 2 hrs | $120 | $25 | $95 |
| (2) Day 1 session | $400 | $25 | $375 |
| (3) Monthly 1 month | $500 | $25 | $475 |
| Edge: Hourly 3 hrs | $180 | $25 | $155 |
| Bonus: Monthly 3 months | $1,500 | $25 | $1,475 |

- Zero HTML comments in `index.html` and `faq.html` (grep-verified).
- JSON-LD parses as valid JSON in both files; FAQ answers byte-identical
  across all three copies (both JSON-LD blocks + visible `faq.html`).

## QA — backend wiring verified 2026-11-21 (headless Chromium, 390px)

`qa.js` re-run after wiring with the placeholder URL: all 4 math cases
pass, zero page errors, Tier 0 wording intact. `qa-backend.js` drives the
page with `APPS_SCRIPT_URL` pointed at a local stub (captured via request
interception — this VM's Chromium blocks loopback navigation — and no real
row was ever posted to the live Sheet):

- (A) Confirmed booking POSTs exactly once with the full payload exact
  (ref, status, contact, plan, hours/days/months, dates, time, band size,
  gear joined with `; `, location, total/deposit/balance/saving); lock
  button reads "Confirm booking" and lock/confirm copy switches to the
  saved-to-sheet wording; a later `pagehide` sends no lead.
- (B) Abandoning after contact sends exactly one `status: 'lead'` POST
  with name/email and an RS-#### ref; a second `pagehide` sends nothing.
- (C) Abandoning with no contact sends nothing.
- Confetti: 4,138 painted canvas pixels sampled mid-burst on confirm.
- PNG summary: 249 KB, valid PNG magic, ref-named file.
- Screenshots: `preview/` (loader, contact, plan, hourly, gear, estimate,
  lock, confirm, confetti).

Chromium launch note: this VM's Chromium requires a Hatch WebGL domain policy
at startup. The QA scripts pass `--hatch-webgl-allowed-domains-file` +
`--hatch-webgl-allowed-domains-sha256` using the policy at
`~/workspace/qa-rig/webgl-policy.txt` (header
`hatch-webgl-allowed-domains-v1` + one registrable domain). Without the flags
the browser refuses to start.

## Placeholders / open inputs (nothing invented)

- Business name: "DMV Rehearsal Studio" is a working name — swap when the
  real name is chosen. Typographic wordmark only; no logo file exists.
- No logo — no `logo.jpg`, no icon PNGs, no og-image. Manifest has no icons;
  favicon is an inline SVG "RS" monogram (typographic, not a logo image).
- No phone, email, or street address — omitted from the page, JSON-LD,
  `faq.html`, and `llms.txt`. `CONFIG.STUDIO_PHONE`, `CONFIG.STUDIO_EMAIL`,
  `CONFIG.STUDIO_ADDRESS` are `PASTE_` placeholders.
- No social profiles, no reviews, no `priceRange` — omitted, not invented.
- Deposit payment link: `CONFIG.DEPOSIT_LINK` = https://square.link/u/Fnn4iTde (created 2026-11-27 in Square, DMV Rehearsal Deposit $25 only, verified live).
- Package payment links: `CONFIG.PACKAGE_LINKS` = hourly https://square.link/u/1tHF2ZO9, day https://square.link/u/qlsRl7dM, monthly https://square.link/u/Hn2Ori1A (created 2026-11-27 in Square, one per item, verified live). Square cannot pin a payment link to one variation, so each link offers all of that item's variations and the buyer picks one at checkout; Brian chose this 3-link approach 2026-11-27.
- Backend: Tier 1 Apps Script LIVE since 2026-11-26 (Web app Version 1,
  /exec URL in `CONFIG.APPS_SCRIPT_URL`, artifact v3 byte-identical).
  `CALENDAR_ID` still `PASTE_` — calendar events skipped
  until a booking calendar is chosen. Live test booking through the
  published artifact still PENDING (see Deploy step 6).
- Site URL: `bookit-dmv-rehearsal.pages.dev` is assumed from the repo naming
  convention; confirm the real Pages URL (and repo
  `radioplayinc/bookit-dmv-rehearsal`) at deploy and update canonical/OG/
  JSON-LD/sitemap/robots/llms.txt if it differs.
- Hours policy: monthly unused hours do not roll over "unless the studio
  says so" — confirm the real rollover rule.
- Day-session start times capped at 2:00 PM (10-hour day ends by midnight) —
  confirm real operating hours.
- Schema type: `LocalBusiness` (no exact schema.org type for a rehearsal
  studio; `MusicSchool` is for instruction, so it was not used).

## SEO pack

Head meta + canonical + OG/Twitter + JSON-LD `@graph` (`LocalBusiness` +
`FAQPage`, 8 Q&As) + `<noscript>` summary in `index.html`; scrolling
`faq.html` in the same design system; `sitemap.xml`, `robots.txt`,
`llms.txt`, `manifest.webmanifest`. Free activation after deploy: Google
Search Console + Bing Webmaster Tools sitemap submission, Google Business
Profile with the same name/phone/area as the JSON-LD.

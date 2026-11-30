# DMV Rehearsal Studio — Bookit booking site

Bookit-type (route 2, new vertical) customer-only booking site for a rehearsal
studio for bands in the DMV area. Single self-contained `index.html`, Tier 1
LIVE (Apps Script backend deployed 2026-11-26, Web app Version 1).

MERGE (v9, 2026-11-30, Basqi-approved): the live repo build is the base —
Basqi wired Square himself — layered with the newest (v8) wording. Payment
is Square checkout links on the CONFIRM screen ("Pay $25 deposit" + "Pay
package balance", plain new-tab links, no gating, no payment tracking).
No Jim anywhere. Script is v6 (NOT yet redeployed — see Backend). Artifact
v9 pending push to GitHub/Pages — the live site still serves Basqi's
pre-merge build until then.

Current state (2026-11-30):
- Live URL: `https://bookit-dmv-rehearsal.pages.dev/`; repo
  `radioplayinc/bookit-dmv-rehearsal` (main; Pages auto-deploys on push).
- Square links (all four verified resolving, merchant DG3V7EZXB6XTC):
  deposit $25 https://square.link/u/Fnn4iTde; hourly $60
  https://square.link/u/1tHF2ZO9; day $400 https://square.link/u/qlsRl7dM;
  monthly $500 https://square.link/u/Hn2Ori1A.
- Script v6 (this folder): Basqi's Nov 28 HTML-email + PDF version with
  copy updates only (introductory framing; hourly/day balance due when
  you book your session; monthly balance due at lease start Dec 1st;
  monthly reuse line — "Each later month is $500, due on the 1st —
  reuse this link."). NOT yet redeployed — live bookings still run
  Version 1 until Basqi re-pastes and deploys a new version.
- The customer email is a full HTML email (summary table, pay buttons,
  Crank Nation logo) with the booking summary attached as a PDF built in
  Apps Script from the same booking data; the plain-text body is the
  fallback. The logo is `assets/crank-nation-logo.jpg`, hosted on the
  site so the email and the PDF can both use it.

- Workspace: `~/workspace/bookit-dmv-rehearsal/`
- Phone-review artifact: `dmv-rehearsal-studio-booking` (web_static)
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

- $25 deposit today, paid in addition to the package price, locks in these
  introductory rates. Rates go up after the introductory period; bands
  who locked in keep the special rate. No end date or future prices are
  stated anywhere (none given).
- Balance, the full package price: hourly/day due when you book your
  session (decided 2026-11-27); monthly due at lease start,
  December 1st, 2026, collected through the Square package link on the
  confirmation screen. Each later month is $500, due on the 1st — reuse
  the same monthly link.
- Total due overall is package price + $25 deposit.
- Savings shown on Day/Monthly vs hourly: Day saves $200 per day
  (10 hrs hourly = $600), Monthly saves $2,500 per month (50 hrs hourly =
  $3,000).

## Change — 2026-11-27 (deposit is additional, hourly capped at 5 hrs)

Brian confirmed for the Square setup: the $25 deposit is ADDITIONAL on top
of the package price, not credited toward it, and hourly variations stop at
5 hours (drop 6-10 hrs). Balance due is the FULL package price: hourly/day
due when you book your session (decided 2026-11-27), monthly due at lease
start, December 1st. This supersedes the math in the Nov 21 / Nov 26 QA
tables below, which showed balance as package price minus $25.

| Case | Package price | Deposit today (additional) | Balance due | Total due overall |
|---|---|---|---|---|
| (1) Hourly 2 hrs | $120 | $25 | $120 — due when you book | $145 |
| (2) Hourly 3 hrs | $180 | $25 | $180 — due when you book | $205 |
| (3) Hourly 4 hrs | $240 | $25 | $240 — due when you book | $265 |
| (4) Hourly 5 hrs | $300 | $25 | $300 — due when you book | $325 |
| (5) Day 1 session | $400 | $25 | $400 — due when you book | $425 |
| (6) Monthly 1 month | $500 | $25 | $500 — due at lease start, Dec 1st | $525 |
| (7) Monthly 3 months | $1,500 | $25 | $1,500 — due at lease start, Dec 1st; later months $500/mo due on the 1st | $1,525 |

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
signal color, downloadable PNG booking summary 1200x1840, Square pay
buttons "Pay $25 deposit" + "Pay package balance").

All date strips open December 1st, 2026 (leases start Dec 1st) and show the
next 14 days. All times America/New_York.

## Ending

Package price + $25 deposit (additional). No card fields on the site. The Lock screen states
the offer terms ($25 today, in addition to the package price, locks the
introductory rates; balance is the full package price — hourly/day due
when you book your session, monthly due at lease start Dec 1st). After
confirming, the Confirmation screen shows a "Pay $25 deposit" button and
a "Pay package balance" button, each opening its Square payment link in
a new tab, and the customer confirmation email (Apps Script) is a full
HTML email with the same links plus the booking summary attached as a
PDF. The balance button uses the link for the plan the customer booked
(Hourly, Day Rate, or Monthly Lease); the buyer picks their hours, days,
or months on the Square page, because Square payment links cannot be
pinned to one variation. `CONFIG.DEPOSIT_LINK` is
https://square.link/u/Fnn4iTde (created 2026-11-27, Square, Crank
Nation Studios, DMV Rehearsal Deposit $25 only). When no backend is
configured the site is a demo: it plainly says no payment is taken here
and no invoice, email, or text is sent yet, and the Pay $25 deposit
button is hidden, so a demo booking cannot take a real deposit. With the
backend live, the button shows once the booking is saved.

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
v9 (merge build), byte-identical to the workspace source — pending push
to GitHub/Pages.

- Sheet: "DMV Rehearsal Studio — Bookings"
  https://docs.google.com/spreadsheets/d/1MW_NLDK6I6o305PkLO3Jp8_2FOJ3LMoVtrqckAG2_JI/edit
  Tab "Bookings", header row A1:T1 (20 columns, do NOT reorder):
  Timestamp, Ref, Status, Name, Band, Email, Phone, Plan, Hours, Days,
  Months, Dates, Start time, Band size, Gear / Storage, Location, Total,
  Deposit today, Balance due, Savings vs hourly. (Headers U/V — "Deposit
  paid" / "First month paid" — were added to the Sheet 2026-11-26 during
  an earlier payment design; the v6 script writes the original 20
  columns only, so U/V stay blank. No payment-status flags are posted.)
- Script: `rehearsal-apps-script.js` (modeled on
  `~/workspace/moovit-studio-demo/studio-apps-script.js`). `doPost` appends
  one row per booking/lead (creates the tab + header row if missing),
  upserts ONE Calendar event per ref (updates in place, never duplicates;
  skipped while `CALENDAR_ID` is `PASTE_` and skipped for monthly leases,
  which have no start time), emails the studio owner on every event and
  the customer on confirmed bookings. The customer email is a full HTML
  email (summary table, pay buttons, Crank Nation logo at the top) with
  the booking summary attached as a PDF built in Apps Script from the
  same booking data (logo, summary table, totals, pay links); the
  plain-text body is kept as the fallback. `STUDIO_EMAIL` defaults to
  `billionairebriang@gmail.com` (changeable in CONFIG). `doGet` slots
  endpoint returns `{slots: []}` — the front end uses its own slots.
  The script NEVER computes balance — it writes `d.balance` exactly as
  the site posts it, and the emails echo the posted total / deposit /
  balance verbatim.
  **v6 (2026-11-30, NOT yet redeployed):** built on Basqi's Nov 28
  HTML-email + PDF version; copy updates only — introductory-rates
  framing ("locks these introductory rates. Rates go up after the
  introductory period."), plan-conditional balance-due wording
  (hourly/day: "Balance due when you book your session"; monthly:
  "Balance due at lease start, December 1st"), and a monthly reuse
  line in all three places ("Each later month is $500, due on the 1st
  — reuse this link."). No logic, amounts, links, columns, or email
  structure changed. The monthly link in the customer email is
  `CONFIG.PACKAGE_LINKS.monthly` (same URL as in `index.html`); the
  script carries no separate `MONTHLY_LINK`. The script file in this
  folder changed — **Basqi must re-paste it and deploy a NEW VERSION**
  (Deploy > Manage deployments > pencil > Version: New version >
  Deploy) for the new wording to take effect. The /exec URL stays the
  same, so `index.html` needs no change. Until then, live bookings
  still land (Version 1: 20 values, U/V blank, pre-merge email wording).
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
   published file, not just the workspace copy.~~ Done — live at
   https://bookit-dmv-rehearsal.pages.dev/ (repo
   `radioplayinc/bookit-dmv-rehearsal`, Pages auto-deploys on push to
   main). Artifact v9 (merge build) pending push — the live site still
   serves Basqi's pre-merge build (older wording, same Square buttons)
   until the merge is pushed.
6. LIVE TEST (done 2026-11-26 13:24 ET, through the live Pages URL): one
   clearly fake booking RS-3010 (TEST Delete Me / TEST BAND — DELETE,
   Hourly 2 hrs Dec 1 10:00 AM, $120 / $25 / $95) landed a Sheet row
   with all fields exact + owner email and customer email both sent;
   test row deleted after, sheet verified clean (header only).
   **NOTE: that test ran before payments. After the merge is published,
   re-run a fake booking to prove the Square buttons show with the right
   hrefs per plan and the Sheet row lands — do NOT click the pay links
   in the test (they are real $25/$60/$400/$500 charges).**
7. v6 SCRIPT RE-DEPLOY (pending — Basqi): re-paste
   `rehearsal-apps-script.js` and deploy a NEW VERSION (Deploy >
   Manage deployments > pencil > Version: New version > Deploy).
   The /exec URL does not change.
8. Optional: set `CALENDAR_ID` in the script CONFIG to the studio's
   booking calendar so confirmed bookings also create calendar events.

## QA — merge verified 2026-11-30 (headless Chromium, 390px)

`qa-golive.js` + `qa-payments.js` rewritten for the merged build (the v8
paystep/popup/gating QA was retired with the v8 design). Both drive the
REAL `index.html` (live /exec URL in CONFIG) with every request to
`script.google.com` aborted in the browser after capturing the POST body,
so QA posted NOTHING to the live Sheet; `qa-payments.js` also drives a
TEMP demo copy with the /exec URL replaced by `PASTE_`:

- `qa-golive.js`: all 5 cases pass — hourly 2hr $145, day 1 $425,
  monthly 1 $525, monthly 3 $1,525, edge hourly 3hr $205 — zero page
  errors, no overflow, exactly 1 blocked POST per case. Assertions:
  estimate breakdown labels (hourly/day "Balance due when you book
  your session", monthly "Balance due at lease start — Dec 1st"),
  estimate lede per plan, lock lede per plan, lock note "lock your
  introductory rates", confirm pay buttons with the exact Square hrefs
  per plan (deposit Fnn4iTde, hourly 1tHF2ZO9, day qlsRl7dM, monthly
  Hn2Ori1A), `target="_blank"`, pay notes per plan, zero `.paystep`
  elements.
- `qa-payments.js`: FAQ identical ×3 (8 Q&As, no Jim, no tax rate
  stated, Square tax wording present); live cases assert math, copy,
  pay-button hrefs/visibility, zero `window.open` calls, exactly 1
  captured POST per booking with status confirmed and payload
  total/deposit/balance exact — and NO `depositPaid`/`firstMonthPaid`
  keys in the payload. Demo case: lock button "Confirm demo booking",
  demo lede "saved nowhere", pay buttons + notes hidden (computed
  display `none`), 0 posts, 0 popups.
- Inline scripts pass `node --check` (both `<script>` blocks);
  `rehearsal-apps-script.js` passes `node --check`. JSON-LD parses as
  valid JSON in both files; FAQ answers byte-identical across all three
  copies.
- Final sweep (grep-verified): zero "Jim", zero "special rates", zero
  `PASTE_DEPOSIT`/`PASTE_MONTHLY`, zero HTML comments, no `<iframe>`,
  no `window.open` in the site code. The only remaining "lease start"
  strings are the monthly-conditional branches (computeEstimate label
  + PNG balance line) — hourly/day balances never say "lease start".
- CAUGHT + FIXED during the merge: the Q3/Q4 FAQ insert first landed
  INSIDE the "When do leases start?" JSON object (invalid JSON) and
  split its visible card in `faq.html`. Fixed by inserting BEFORE the
  leases question; the node JSON-parse + visible-vs-LD comparison in
  QA now guards all three copies.
- Superseded: the v8 `[hidden]{display:none!important}` fix does not
  apply to the merged build — the live base hides pay buttons with
  `style.display`, not the `hidden` attribute, and QA asserts computed
  display. The v8 paystep/popup/gating QA (depositPaid/firstMonthPaid,
  "I have completed payment", confirm gating, undo) was retired with
  the v8 design.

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
- Logo: the Crank Nation logo (`assets/crank-nation-logo.jpg`) is hosted
  on the site and used in the customer email and the PDF summary. No
  other logo, icon PNGs, or og-image exist; favicon is an inline SVG "RS"
  monogram (typographic, not a logo image).
- No phone, email, or street address — omitted from the page, JSON-LD,
  `faq.html`, and `llms.txt`. `CONFIG.STUDIO_PHONE`, `CONFIG.STUDIO_EMAIL`,
  `CONFIG.STUDIO_ADDRESS` are `PASTE_` placeholders.
- No social profiles, no reviews, no `priceRange` — omitted, not invented.
- Deposit payment link: `CONFIG.DEPOSIT_LINK` = https://square.link/u/Fnn4iTde (created 2026-11-27 in Square, DMV Rehearsal Deposit $25 only, verified live).
- Package payment links: `CONFIG.PACKAGE_LINKS` = hourly https://square.link/u/1tHF2ZO9, day https://square.link/u/qlsRl7dM, monthly https://square.link/u/Hn2Ori1A (created 2026-11-27 in Square, one per item, verified live). Square cannot pin a payment link to one variation, so each link offers all of that item's variations and the buyer picks one at checkout; Brian chose this 3-link approach 2026-11-27. The script carries the monthly link as `CONFIG.PACKAGE_LINKS.monthly` (same URL as in `index.html` — the script has no separate `MONTHLY_LINK`); the customer email uses the booked plan's package link as its "Pay package balance" button.
- Backend: Tier 1 Apps Script LIVE since 2026-11-26 (Web app Version 1,
  /exec URL in `CONFIG.APPS_SCRIPT_URL`, artifact v9 byte-identical,
  pending push). Script v6 in this folder is NOT yet redeployed.
  `CALENDAR_ID` still `PASTE_` — calendar events skipped
  until a booking calendar is chosen. Live test booking through the
  published artifact done 2026-11-26 (RS-3010, see Deploy step 6);
  re-run after the merge is published (do NOT click the pay links).
- Site URL: `bookit-dmv-rehearsal.pages.dev` (repo
  `radioplayinc/bookit-dmv-rehearsal`, Pages auto-deploys on push to main).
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

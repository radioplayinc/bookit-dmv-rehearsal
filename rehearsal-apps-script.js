/**
 * DMV Rehearsal Studio — Google Apps Script backend (Tier 1).
 *
 * Sheet: "DMV Rehearsal Studio — Bookings"
 * https://docs.google.com/spreadsheets/d/1MW_NLDK6I6o305PkLO3Jp8_2FOJ3LMoVtrqckAG2_JI/edit
 * Tab: "Bookings" — 20 columns, do NOT reorder them:
 * Timestamp, Ref, Status, Name, Band, Email, Phone, Plan, Hours, Days,
 * Months, Dates, Start time, Band size, Gear / Storage, Location, Total,
 * Deposit today, Balance due, Savings vs hourly.
 *
 * DEPLOY (Basqi, ~5 minutes, $0):
 * 1. Open the Sheet above > Extensions > Apps Script.
 * 2. Delete the default Code.gs contents and paste this whole file.
 * 3. Fill CONFIG below if needed (STUDIO_EMAIL is already Basqi's;
 *    CALENDAR_ID stays PASTE_ until a booking calendar is chosen —
 *    calendar events are simply skipped until then).
 * 4. Deploy > New deployment > Web app > Execute as: Me >
 *    Who has access: Anyone > Deploy. Copy the /exec URL.
 * 5. Paste that URL into CONFIG.APPS_SCRIPT_URL in index.html
 *    (replacing 'PASTE_APPS_SCRIPT_URL'), then re-publish the site
 *    (artifact update / Pages deploy). Bookings start landing in the
 *    Sheet from that moment; until then the site keeps working as a
 *    local-only demo and says so on screen.
 *
 * What it does:
 * - Appends one row per booking / lead to the "Bookings" tab.
 *   (Creates the tab + header row if missing, same 20 headers.)
 * - Creates ONE calendar event per booking ref (updates in place on
 *   later status posts, never duplicates). Skipped when CALENDAR_ID
 *   is unfilled, and skipped for monthly leases (no start time).
 * - Emails the studio owner on every event and the customer on
 *   confirmed bookings.
 */
var CONFIG = {
  STUDIO_EMAIL: 'billionairebriang@gmail.com',
  CALENDAR_ID: 'PASTE_CALENDAR_ID',
  BUSINESS_NAME: 'DMV Rehearsal Studio',
  SHEET_NAME: 'Bookings'
};

var HEADERS = ['Timestamp', 'Ref', 'Status', 'Name', 'Band', 'Email', 'Phone',
  'Plan', 'Hours', 'Days', 'Months', 'Dates', 'Start time', 'Band size',
  'Gear / Storage', 'Location', 'Total', 'Deposit today', 'Balance due',
  'Savings vs hourly'];

function doPost(e) {
  var out = { ok: true };
  try {
    var data = JSON.parse(e.postData.contents);
    writeRow_(data);
    upsertCalendarEvent_(data);
    notify_(data);
  } catch (err) {
    out = { ok: false, error: String(err) };
  }
  return ContentService
    .createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  // Availability endpoint. No busy slots are reported and the front end
  // works from its own slot list. Wire real calendar free/busy here
  // when the studio goes live.
  if (e && e.parameter && e.parameter.action === 'slots') {
    return ContentService
      .createTextOutput(JSON.stringify({ slots: [] }))
      .setMimeType(ContentService.MimeType.JSON);
  }
  return ContentService.createTextOutput('ok');
}

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(CONFIG.SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(CONFIG.SHEET_NAME);
    sh.appendRow(HEADERS);
  }
  return sh;
}

function writeRow_(d) {
  sheet_().appendRow([
    new Date(), d.ref || '', d.status || '',
    d.fullName || '', d.bandName || '', d.email || '', d.phone || '',
    d.plan || '', d.hours || '', d.days || '', d.months || '',
    d.dates || '', d.time || '', d.bandSize || '', d.gear || '',
    d.locationPref || '', d.total || '', d.deposit || '', d.balance || '',
    d.saving || ''
  ]);
}

function upsertCalendarEvent_(d) {
  if (!d.ref || !d.dates || !d.time) return;
  if (CONFIG.CALENDAR_ID.indexOf('PASTE_') === 0) return;
  var cal = CalendarApp.getCalendarById(CONFIG.CALENDAR_ID);
  if (!cal) return;
  var firstDate = String(d.dates).split(',')[0].trim();
  var start = new Date(firstDate + 'T' + d.time + ':00');
  if (isNaN(start.getTime())) return;
  var hours = Number(d.hours) || 1;
  var end = new Date(start.getTime() + hours * 3600 * 1000);
  var title = CONFIG.BUSINESS_NAME + ' · ' + (d.plan || 'Rehearsal') + ' · ' + d.ref;
  var existing = cal.getEvents(start, new Date(start.getTime() + 24 * 3600 * 1000));
  for (var i = 0; i < existing.length; i++) {
    if (existing[i].getTitle().indexOf(d.ref) !== -1) {
      existing[i].setTitle(title);
      existing[i].setTime(start, end);
      return;
    }
  }
  cal.createEvent(title, start, end, {
    description: 'Band: ' + (d.bandName || '') +
      '\nBooked by: ' + (d.fullName || '') +
      '\nContact: ' + (d.email || '') + ' / ' + (d.phone || '') +
      '\nPlan: ' + (d.plan || '') + ' · Dates: ' + (d.dates || '') +
      '\nBand size: ' + (d.bandSize || '') + ' · Gear/storage: ' + (d.gear || '') +
      '\nLocation: ' + (d.locationPref || '') +
      '\nTotal: ' + (d.total || '') + ' · Deposit today: ' + (d.deposit || '') +
      ' · Balance due: ' + (d.balance || '') +
      '\nStatus: ' + (d.status || '')
  });
}

function notify_(d) {
  if (CONFIG.STUDIO_EMAIL.indexOf('PASTE_') === 0) return;
  var subject = CONFIG.BUSINESS_NAME + ' · ' + (d.status || 'booking') + ' · ' + (d.ref || '');
  var body = [
    'Ref: ' + (d.ref || ''),
    'Status: ' + (d.status || ''),
    'Name: ' + (d.fullName || ''),
    'Band: ' + (d.bandName || ''),
    'Email: ' + (d.email || ''),
    'Phone: ' + (d.phone || ''),
    'Plan: ' + (d.plan || ''),
    'Hours: ' + (d.hours || '') + ' · Days: ' + (d.days || '') + ' · Months: ' + (d.months || ''),
    'Dates: ' + (d.dates || '') + ' · Start time: ' + (d.time || ''),
    'Band size: ' + (d.bandSize || ''),
    'Gear / storage: ' + (d.gear || ''),
    'Location: ' + (d.locationPref || ''),
    'Total: ' + (d.total || '') + ' · Deposit today: ' + (d.deposit || '') +
      ' · Balance due: ' + (d.balance || '') + ' · Saves vs hourly: ' + (d.saving || '')
  ].join('\n');
  MailApp.sendEmail(CONFIG.STUDIO_EMAIL, subject, body);

  if (d.email && d.status === 'confirmed') {
    var BALANCE_LINKS = {hourly: 'https://square.link/u/1tHF2ZO9', day: 'https://square.link/u/qlsRl7dM', monthly: 'https://square.link/u/Hn2Ori1A'};
    var balanceLink = BALANCE_LINKS[d.plan] || '';
    var balanceLine = balanceLink ? ' Pay your package balance here: ' + balanceLink + ' (pick your hours, days, or months on the Square page).' : '';
    MailApp.sendEmail(d.email,
      CONFIG.BUSINESS_NAME + ' · Booking ' + (d.ref || ''),
      'You are booked in.\n\n' + body +
      '\n\nYour $25 deposit, paid in addition to the package price, locks these special rates. The balance, the full package price, is due at lease start, December 1st. Pay your $25 deposit here: https://square.link/u/Fnn4iTde' + balanceLine + '\n\nThe studio confirms every booking personally.');
  }
}

/**
 * DMV Rehearsal Studio — Google Apps Script backend (Tier 1).
 *
 * Version 6 — 2026-11-30. Based on Basqi's Nov 28 version (HTML customer
 * email + booking-summary PDF + Crank Nation logo). Copy updates only:
 * introductory-rates framing and plan-conditional balance-due wording
 * (hourly/day: due when you book your session; monthly: due at lease
 * start, December 1st). No logic, amounts, links, columns, or email
 * structure changed. Re-paste + deploy a NEW VERSION for this to take
 * effect; the /exec URL stays the same.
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
 * 4. Deploy > Manage deployments > edit the existing Web app deployment >
 *    Version: New version > Deploy. The /exec URL stays the same.
 *    (First deploy: Deploy > New deployment > Web app > Execute as: Me >
 *    Who has access: Anyone > Deploy. Copy the /exec URL into
 *    CONFIG.APPS_SCRIPT_URL in index.html.)
 *
 * What it does:
 * - Appends one row per booking / lead to the "Bookings" tab.
 *   (Creates the tab + header row if missing, same 20 headers.)
 * - Creates ONE calendar event per booking ref (updates in place on
 *   later status posts, never duplicates). Skipped when CALENDAR_ID
 *   is unfilled, and skipped for monthly leases (no start time).
 * - Emails the studio owner on every event and the customer on
 *   confirmed bookings. The customer email is a full HTML email
 *   (summary table, pay buttons, Crank Nation logo) with the booking
 *   summary attached as a PDF. The plain-text body is kept as the
 *   fallback for clients that do not render HTML.
 */
var CONFIG = {
  STUDIO_EMAIL: 'billionairebriang@gmail.com',
  CALENDAR_ID: 'PASTE_CALENDAR_ID',
  BUSINESS_NAME: 'DMV Rehearsal Studio',
  SHEET_NAME: 'Bookings',
  LOGO_URL: 'https://bookit-dmv-rehearsal.pages.dev/assets/crank-nation-logo.jpg',
  DEPOSIT_LINK: 'https://square.link/u/Fnn4iTde',
  PACKAGE_LINKS: {
    hourly: 'https://square.link/u/1tHF2ZO9',
    day: 'https://square.link/u/qlsRl7dM',
    monthly: 'https://square.link/u/Hn2Ori1A'
  }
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

function esc_(s) {
  return String(s || '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function planLabel_(d) {
  if (d.plan === 'hourly') return 'Hourly · ' + (d.hours || '') + ' hrs';
  if (d.plan === 'day') return 'Day rate · ' + (d.days || '') +
    ((Number(d.days) === 1) ? ' day' : ' days') + ' (' + (d.hours || '') + ' hrs)';
  if (d.plan === 'monthly') return 'Monthly · ' + (d.months || '') +
    ((Number(d.months) === 1) ? ' month' : ' months') + ' (' + (d.hours || '') + ' hrs)';
  return d.plan || '';
}

// Balance-due wording is plan-conditional (decided 2026-11-27):
// hourly/day balances are due when the band books its session;
// monthly balances are due at lease start, December 1st.
function balanceDueLabel_(d) {
  if (d.plan === 'monthly') return 'Balance due at lease start, December 1st';
  return 'Balance due when you book your session';
}

function balanceDueSentence_(d) {
  if (d.plan === 'monthly') return 'The balance, the full package price, is due at lease start, December 1st.';
  return 'The balance, the full package price, is due when you book your session.';
}

function customerHtml_(d, balanceLink) {
  var rows = [
    ['Booking ref', d.ref || ''],
    ['Plan', planLabel_(d)],
    ['Band', d.bandName || ''],
    ['Booked by', d.fullName || ''],
    ['Dates', d.dates || ''],
    ['Start time', d.time || ''],
    ['Band size', d.bandSize || ''],
    ['Gear / storage', d.gear || ''],
    ['Location', d.locationPref || '']
  ];
  var rowHtml = '';
  for (var i = 0; i < rows.length; i++) {
    if (!rows[i][1]) continue;
    rowHtml += '<tr><td style="padding:10px 12px;color:#6E6660;font-size:14px;border-bottom:1px solid #E4DED6;">' +
      esc_(rows[i][0]) + '</td><td style="padding:10px 12px;color:#171412;font-size:14px;font-weight:700;text-align:right;border-bottom:1px solid #E4DED6;">' +
      esc_(rows[i][1]) + '</td></tr>';
  }
  var totals = '<p style="font-size:16px;color:#171412;margin:20px 0 4px;">Deposit today: <strong>' +
    esc_(d.deposit || '') + '</strong></p>' +
    '<p style="font-size:16px;color:#171412;margin:4px 0;">' + balanceDueLabel_(d) + ': <strong>' +
    esc_(d.balance || '') + '</strong></p>' +
    '<p style="font-size:18px;color:#171412;margin:4px 0;">Total due overall: <strong>' +
    esc_(d.total || '') + '</strong></p>';
  if (d.saving && d.saving !== '$0' && d.saving !== '$0.00') {
    totals += '<p style="font-size:14px;color:#E8442E;margin:4px 0;">You save ' +
      esc_(d.saving) + ' vs hourly.</p>';
  }
  var balanceBtn = '';
  if (balanceLink) {
    balanceBtn = '<a href="' + balanceLink + '" style="display:inline-block;background:#171412;color:#ffffff;font-weight:800;font-size:15px;text-decoration:none;padding:14px 24px;border-radius:999px;margin:6px 6px 6px 0;">Pay package balance</a>';
  }
  var monthlyNote = '';
  if (d.plan === 'monthly') {
    monthlyNote = '<p style="font-size:14px;line-height:1.5;color:#171412;">Each later month is $500, due on the 1st — reuse this link.</p>';
  }
  return '<div style="background:#FAF7F2;font-family:Arial,Helvetica,sans-serif;color:#171412;padding:24px 0;">' +
    '<div style="max-width:600px;margin:0 auto;background:#ffffff;border:1px solid #E4DED6;border-radius:12px;overflow:hidden;">' +
    '<div style="background:#171412;padding:28px 24px 20px;text-align:center;">' +
    '<img src="' + CONFIG.LOGO_URL + '" alt="Crank Nation Studios" width="220" style="display:block;margin:0 auto;max-width:220px;height:auto;background:#ffffff;border-radius:8px;padding:10px;" />' +
    '<div style="width:66px;height:6px;background:#E8442E;margin:18px auto 0;border-radius:3px;"></div>' +
    '<p style="color:#ffffff;font-size:12px;letter-spacing:3px;margin:14px 0 0;">DMV REHEARSAL STUDIO</p></div>' +
    '<div style="padding:24px;">' +
    '<h1 style="font-size:26px;line-height:1.2;margin:0 0 8px;">Your booking is confirmed</h1>' +
    '<p style="font-size:15px;line-height:1.5;color:#171412;">Hi ' + esc_(d.bandName || d.fullName || 'there') + ',</p>' +
    '<p style="font-size:15px;line-height:1.5;color:#171412;">Your booking with DMV Rehearsal Studio is confirmed. Here is your summary:</p>' +
    '<table style="width:100%;border-collapse:collapse;border:1px solid #E4DED6;margin:16px 0;">' + rowHtml + '</table>' +
    totals +
    '<p style="font-size:14px;line-height:1.5;color:#6E6660;">Your $25 deposit, paid in addition to the package price, locks these introductory rates. Rates go up after the introductory period. ' + balanceDueSentence_(d) + '</p>' +
    '<div style="margin:18px 0 6px;">' +
    '<a href="' + CONFIG.DEPOSIT_LINK + '" style="display:inline-block;background:#E8442E;color:#ffffff;font-weight:800;font-size:15px;text-decoration:none;padding:14px 24px;border-radius:999px;margin:6px 6px 6px 0;">Pay $25 deposit</a>' +
    balanceBtn + '</div>' +
    monthlyNote +
    '<p style="font-size:13px;line-height:1.5;color:#6E6660;">Paying your balance: pick your hours, days, or months on the Square page. Your booking summary is attached as a PDF.</p>' +
    '<p style="font-size:15px;line-height:1.5;">Questions? Just reply to this email.</p>' +
    '<p style="font-size:15px;line-height:1.5;margin-bottom:0;">&mdash; DMV Rehearsal Studio</p>' +
    '<p style="font-size:13px;line-height:1.5;color:#6E6660;">Crank Nation Studios &middot; 4600 Powder Mill Rd, Beltsville, MD &middot; (301) 955-6914</p>' +
    '</div></div></div>';
}

function summaryPdf_(d) {
  var doc = DocumentApp.create('DMV Rehearsal Booking ' + (d.ref || ''));
  var body = doc.getBody();
  body.setMarginTop(54).setMarginBottom(54).setMarginLeft(54).setMarginRight(54);
  try {
    var logo = UrlFetchApp.fetch(CONFIG.LOGO_URL, { muteHttpExceptions: true }).getBlob();
    var img = body.appendImage(logo);
    img.setWidth(260);
    var imgPara = body.getParagraphs()[body.getParagraphs().length - 1];
    imgPara.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  } catch (e) {
    // Logo is decorative; a missing logo must not block the PDF.
  }
  var title = body.appendParagraph('DMV REHEARSAL STUDIO');
  title.setHeading(DocumentApp.ParagraphHeading.TITLE);
  title.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  var sub = body.appendParagraph('BOOKING SUMMARY · ' + (d.ref || ''));
  sub.setAlignment(DocumentApp.HorizontalAlignment.CENTER);
  var rows = [
    ['Booking ref', d.ref || ''],
    ['Plan', planLabel_(d)],
    ['Band', d.bandName || ''],
    ['Booked by', d.fullName || ''],
    ['Email', d.email || ''],
    ['Phone', d.phone || ''],
    ['Dates', d.dates || ''],
    ['Start time', d.time || ''],
    ['Band size', d.bandSize || ''],
    ['Gear / storage', d.gear || ''],
    ['Location', d.locationPref || '']
  ];
  var tableRows = [];
  for (var i = 0; i < rows.length; i++) {
    if (rows[i][1]) tableRows.push(rows[i]);
  }
  var table = body.appendTable(tableRows);
  table.setBorderWidth(0);
  var totals = body.appendParagraph(
    'Deposit today: ' + (d.deposit || '') +
    '\n' + balanceDueLabel_(d) + ': ' + (d.balance || '') +
    '\nTotal due overall: ' + (d.total || ''));
  totals.setHeading(DocumentApp.ParagraphHeading.HEADING2);
  if (d.saving && d.saving !== '$0' && d.saving !== '$0.00') {
    body.appendParagraph('You save ' + d.saving + ' vs hourly.');
  }
  body.appendParagraph(
    'Your $25 deposit, paid in addition to the package price, locks these introductory rates. ' +
    'Rates go up after the introductory period. ' +
    balanceDueSentence_(d) + '\n' +
    'Pay your $25 deposit here: ' + CONFIG.DEPOSIT_LINK);
  var balanceLink = (CONFIG.PACKAGE_LINKS && CONFIG.PACKAGE_LINKS[d.plan]) || '';
  if (balanceLink) {
    body.appendParagraph('Pay your package balance here: ' + balanceLink +
      ' (pick your hours, days, or months on the Square page).');
  }
  if (d.plan === 'monthly') {
    body.appendParagraph('Each later month is $500, due on the 1st — reuse this link.');
  }
  body.appendParagraph('The studio confirms every booking personally. ' +
    'Crank Nation Studios · 4600 Powder Mill Rd, Beltsville, MD · (301) 955-6914');
  doc.saveAndClose();
  var pdf = DriveApp.getFileById(doc.getId()).getAs('application/pdf');
  pdf.setName('DMV-Rehearsal-Booking-' + (d.ref || 'summary') + '.pdf');
  DriveApp.getFileById(doc.getId()).setTrashed(true);
  return pdf;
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
    var balanceLink = (CONFIG.PACKAGE_LINKS && CONFIG.PACKAGE_LINKS[d.plan]) || '';
    var balanceLine = balanceLink ? ' Pay your package balance here: ' + balanceLink + ' (pick your hours, days, or months on the Square page).' : '';
    var monthlyLine = (d.plan === 'monthly') ? ' Each later month is $500, due on the 1st — reuse this link.' : '';
    var textBody = 'You are booked in.\n\n' + body +
      '\n\nYour $25 deposit, paid in addition to the package price, locks these introductory rates. Rates go up after the introductory period. ' + balanceDueSentence_(d) + ' Pay your $25 deposit here: ' + CONFIG.DEPOSIT_LINK + balanceLine + monthlyLine +
      '\n\nYour booking summary is attached as a PDF.\n\nThe studio confirms every booking personally.';
    var pdf = null;
    try {
      pdf = summaryPdf_(d);
    } catch (e) {
      // A failed PDF must not block the confirmation email itself.
      pdf = null;
    }
    var options = { htmlBody: customerHtml_(d, balanceLink) };
    if (pdf) options.attachments = [pdf];
    MailApp.sendEmail(d.email,
      CONFIG.BUSINESS_NAME + ' · Booking ' + (d.ref || ''),
      textBody, options);
  }
}

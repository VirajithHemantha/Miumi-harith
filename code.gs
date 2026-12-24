/**
 * Google Apps Script Web App for Wedding RSVP
 *
 * Miumi & Harith — 30 January 2027
 *
 * Spreadsheet:
 * Create a new Google Sheet for this wedding and paste its ID into SPREADSHEET_ID below.
 *
 * Sheets "rsvp" and "wishes" are created automatically on the first submission.
 *
 * Setup:
 *  1. Open the spreadsheet → Extensions → Apps Script.
 *  2. Replace everything in Code.gs with this file and click Save.
 *  3. Deploy → New deployment → type "Web app"
 *       Execute as: Me
 *       Who has access: Anyone
 *     → Deploy, allow the permissions, copy the Web app URL (ends with /exec).
 *  4. Paste that URL into `googleScriptUrl` at the top of src/App.tsx.
 *  After editing this script later: Deploy → Manage deployments → Edit →
 *  Version "New version" → Deploy (the URL stays the same).
 */

const SPREADSHEET_ID = "PASTE_NEW_SPREADSHEET_ID_HERE";
const RSVP_SHEET_NAME = "rsvp";
const WISHES_SHEET_NAME = "wishes";
const HEADERS = ["Timestamp", "Name", "Attendance", "Guests", "Invited As", "Message"];
const WISH_HEADERS = ["Timestamp", "Name", "Wish", "Invited As"];

function doPost(e) {
  return handleRequest_(e);
}

function doGet(e) {
  // Opening the /exec URL in a browser shows this — handy to check the deployment works.
  if (!e || !e.parameter || !e.parameter.action) {
    return jsonResponse_({ ok: true, message: "RSVP endpoint is running" });
  }
  return handleRequest_(e);
}

function handleRequest_(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const params = parseParams_(e);
    const action = String(params.action || "").trim().toLowerCase();

    if (action === "rsvp") {
      return jsonResponse_(saveRsvp_(params));
    }

    if (action === "wish") {
      return jsonResponse_(saveWish_(params));
    }

    return jsonResponse_({ ok: false, message: action ? "Invalid action" : "Missing action" });
  } catch (error) {
    return jsonResponse_({
      ok: false,
      message: error && error.message ? error.message : "Unexpected error",
    });
  } finally {
    try { lock.releaseLock(); } catch (err) {}
  }
}

function saveRsvp_(params) {
  const sheet = getSheet_(RSVP_SHEET_NAME, HEADERS);

  const name = String(params.name || "").trim().slice(0, 200);
  const guests = String(params.guests || "").trim();
  const invitedAs = String(params.invitedAs || "").trim().slice(0, 200);
  const message = String(params.message || "").trim().slice(0, 1000);

  if (!name) {
    return { ok: false, message: "Name is required" };
  }

  const guestCount = guests === "0" ? 0 : Math.min(Math.max(parseInt(guests, 10) || 1, 1), 20);
  const attendance = guestCount === 0 ? "Not attending" : "Attending";

  // Prefix values starting with = + - @ so they are stored as text, not formulas.
  sheet.appendRow([new Date(), safeCell_(name), attendance, guestCount, safeCell_(invitedAs), safeCell_(message)]);

  return { ok: true, message: "RSVP saved" };
}

function saveWish_(params) {
  const sheet = getSheet_(WISHES_SHEET_NAME, WISH_HEADERS);

  const name = String(params.name || "").trim().slice(0, 200);
  const wish = String(params.wish || "").trim().slice(0, 500);
  const invitedAs = String(params.invitedAs || "").trim().slice(0, 200);

  if (!name || !wish) {
    return { ok: false, message: "Name and wish are required" };
  }

  sheet.appendRow([new Date(), safeCell_(name), safeCell_(wish), safeCell_(invitedAs)]);

  return { ok: true, message: "Wish saved" };
}

function getSheet_(sheetName, headers) {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(sheetName);

  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#DCE6D6");
    sheet.setFrozenRows(1);
  } else if (sheet.getLastColumn() < headers.length) {
    // An older sheet is missing newer columns (e.g. "Message"): extend the header row.
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold").setBackground("#DCE6D6");
  }

  return sheet;
}

function safeCell_(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function parseParams_(e) {
  const params = Object.assign({}, (e && e.parameter) || {});

  if (!(e && e.postData && e.postData.contents)) {
    return params;
  }

  const contents = String(e.postData.contents || "").trim();
  if (!contents) {
    return params;
  }

  if (contents.charAt(0) === "{") {
    return Object.assign(params, JSON.parse(contents));
  }

  return Object.assign(params, parseFormEncoded_(contents));
}

function parseFormEncoded_(raw) {
  const result = {};
  const pairs = String(raw || "").split("&");

  for (var i = 0; i < pairs.length; i++) {
    if (!pairs[i]) continue;
    var parts = pairs[i].split("=");
    var key = decodeURIComponent((parts[0] || "").replace(/\+/g, " "));
    var value = decodeURIComponent((parts.slice(1).join("=") || "").replace(/\+/g, " "));
    if (key) {
      result[key] = value;
    }
  }

  return result;
}

function jsonResponse_(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

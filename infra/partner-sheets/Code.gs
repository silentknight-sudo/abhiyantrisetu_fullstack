/**
 * Abhiyantri Setu - Partner Registration CRM
 * Google Apps Script backend, bound to the Google Sheet that stores the registrations.
 *
 * Website form -> apps/web /api/partner-registration -> doPost() here -> Google Sheet
 *
 * First run: choose `setup` in the toolbar, press Run, approve access, then copy the shared
 * secret from the Execution log into the website's PARTNER_SHEETS_SECRET.
 * Full steps: docs/partner-registration.md
 */

var CONFIG = {
  SPREADSHEET_NAME: 'Abhiyantri Setu – Partner Registration CRM',
  PHOTO_FOLDER_NAME: 'Abhiyantri Setu – Partner Photos',
  TIMEZONE: 'Asia/Kolkata',
  ID_PREFIX: 'AS-GN',
  PARTNER_ID_PREFIX: 'AS-PTR',
  CAMPAIGN_TARGET: 500,
  LOCK_WAIT_MS: 20000,
  MAX_BODY_CHARS: 6000000,
  MAX_PHOTOS: 6,
  MAX_PHOTO_CHARS: 1200000,
  MAX_PER_MINUTE: 60,
};

var SHEETS = {
  REGISTRATIONS: 'Partner_Registrations',
  VERIFICATION: 'Verification_Records',
  REFERRALS: 'Referral_Tracking',
  EXECUTIVES: 'Field_Executives',
  DASHBOARD: 'Dashboard',
};

/** The first 38 columns are the agreed CRM layout; the rest hold type-specific answers. */
var HEADERS = {
  Partner_Registrations: [
    'Timestamp',
    'Registration_ID',
    'Partner_Type',
    'Full_Name',
    'Business_Name',
    'Mobile_Number',
    'WhatsApp_Number',
    'Age_Confirmed',
    'Gender',
    'Preferred_Language',
    'Primary_Category',
    'Secondary_Categories',
    'Experience',
    'Team_Size',
    'Work_Availability',
    'GST_Status',
    'Staff_Strength',
    'Product_Categories',
    'Equipment_Categories',
    'Profession',
    'Qualification',
    'Service_Areas',
    'Complete_Address',
    'PIN_Code',
    'Service_Radius',
    'Travel_Outside_Area',
    'Previous_Work_Description',
    'Portfolio_Links',
    'Reference_Name',
    'Reference_Mobile',
    'Consent',
    'Acquisition_Source',
    'Referral_ID',
    'Registration_Status',
    'Verification_Status',
    'Partner_ID',
    'Assigned_Executive',
    'Remarks',
    'Profile_Photo',
    'Completed_Projects',
    'Project_Capacity',
    'Business_Registration',
    'Brands_Supplied',
    'Supply_Type',
    'Delivery_Available',
    'Delivery_Radius',
    'Available_Equipment',
    'Equipment_Quantity',
    'Rental_Availability',
    'Specialisation',
    'License_Details',
    'City',
    'Submission_Key',
    // Added with the five-segment form.
    'You_Are',
    'Work_Or_Services',
    'Work_Basis',
    'Rate_Or_Fee',
    'Visit_Charge',
    'Own_Tools',
    'Own_Vehicle',
    'Delivery_Time',
    'Minimum_Order',
    'Operator',
    'Transport_To_Site',
    'Security_Deposit',
    'Insurance_And_Papers',
    'Project_Types',
    'Fee_Basis',
    'Email',
    'GST_Number',
    'Told_By',
  ],
  Verification_Records: [
    'Timestamp',
    'Registration_ID',
    'Partner_ID',
    'Mobile_Verification',
    'Identity_Verification',
    'Address_Verification',
    'Reference_Verification',
    'Skill_Assessment',
    'Verification_Executive',
    'Final_Approval',
    'Approval_Date',
    'Remarks',
  ],
  Referral_Tracking: [
    'Referral_ID',
    'Referrer_Name',
    'Referrer_Mobile',
    'Referred_Partner_ID',
    'Registration_Date',
    'Verification_Status',
    'First_Job_Status',
    'Reward_Amount',
    'Reward_Status',
  ],
  Field_Executives: ['Executive_ID', 'Executive_Name', 'Mobile', 'Assigned_Area', 'Active_Status'],
  Dashboard: [],
};

var PARTNER_TYPES = [
  'Build & Renovate',
  'Quick Home Services',
  'Material Supplier',
  'Equipment Rental',
  'Professional',
];

/** Types used by the first version of the form, still accepted from a page opened earlier. */
var OLD_PARTNER_TYPES = [
  'Individual Skilled Professional',
  'Contractor',
  'Service Agency',
  'Material Supplier',
  'Equipment Rental Provider',
  'Professional / Consultant',
];

var REGISTRATION_STATUSES = ['REGISTERED', 'CONTACTED', 'ACTIVE', 'INACTIVE', 'REJECTED'];
var VERIFICATION_STATUSES = ['PENDING', 'IN_PROGRESS', 'VERIFIED', 'REJECTED'];
var CHECK_STATUSES = ['PENDING', 'DONE', 'FAILED', 'NOT_REQUIRED'];

/** Longest text accepted per field; anything not listed is capped at 200 characters. */
var LONG_FIELDS = {
  Complete_Address: 500,
  Previous_Work_Description: 1500,
  Available_Equipment: 500,
  Brands_Supplied: 300,
  Service_Areas: 600,
  Secondary_Categories: 600,
  Product_Categories: 600,
  Equipment_Categories: 600,
  Work_Or_Services: 600,
};

/** Columns the website may fill. Every other column is set by this script or by your team. */
var CLIENT_FIELDS = [
  'Partner_Type',
  'Full_Name',
  'Business_Name',
  'Mobile_Number',
  'WhatsApp_Number',
  'Gender',
  'Preferred_Language',
  'Primary_Category',
  'Secondary_Categories',
  'Experience',
  'Team_Size',
  'Work_Availability',
  'GST_Status',
  'Staff_Strength',
  'Product_Categories',
  'Equipment_Categories',
  'Profession',
  'Qualification',
  'Service_Areas',
  'Complete_Address',
  'PIN_Code',
  'Service_Radius',
  'Travel_Outside_Area',
  'Previous_Work_Description',
  'Reference_Name',
  'Reference_Mobile',
  'Acquisition_Source',
  'Referral_ID',
  'Completed_Projects',
  'Project_Capacity',
  'Business_Registration',
  'Brands_Supplied',
  'Supply_Type',
  'Delivery_Available',
  'Delivery_Radius',
  'Available_Equipment',
  'Equipment_Quantity',
  'Rental_Availability',
  'Specialisation',
  'License_Details',
  'City',
  'Portfolio_Links',
  'You_Are',
  'Work_Or_Services',
  'Work_Basis',
  'Rate_Or_Fee',
  'Visit_Charge',
  'Own_Tools',
  'Own_Vehicle',
  'Delivery_Time',
  'Minimum_Order',
  'Operator',
  'Transport_To_Site',
  'Security_Deposit',
  'Insurance_And_Papers',
  'Project_Types',
  'Fee_Basis',
  'Email',
  'GST_Number',
  'Told_By',
];

/** Required answers for each segment. The website applies the same rules. */
var REQUIRED_BY_TYPE = {
  'Build & Renovate': ['You_Are', 'Work_Or_Services', 'Experience', 'Work_Basis', 'Rate_Or_Fee'],
  'Quick Home Services': [
    'You_Are',
    'Work_Or_Services',
    'Experience',
    'Work_Availability',
    'Visit_Charge',
    'Own_Tools',
    'Own_Vehicle',
  ],
  'Material Supplier': [
    'Business_Name',
    'Complete_Address',
    'Product_Categories',
    'Supply_Type',
    'Delivery_Available',
  ],
  'Equipment Rental': [
    'Complete_Address',
    'Equipment_Categories',
    'Equipment_Quantity',
    'Rental_Availability',
    'Rate_Or_Fee',
    'Operator',
    'Transport_To_Site',
    'Security_Deposit',
    'Insurance_And_Papers',
  ],
  Professional: [
    'Profession',
    'Qualification',
    'Experience',
    'Work_Or_Services',
    'Project_Types',
    'Fee_Basis',
  ],
};

/** Required answers, including those that depend on another answer. */
function requiredFields_(r) {
  var list = (REQUIRED_BY_TYPE[r.Partner_Type] || []).slice();
  if (r.Partner_Type === 'Build & Renovate') {
    if (r.You_Are === 'Company') list.push('Business_Name');
    if (r.You_Are !== 'Worker') list.push('Team_Size');
  }
  if (r.Partner_Type === 'Quick Home Services' && r.You_Are === 'Agency')
    list.push('Business_Name', 'Staff_Strength');
  if (r.Partner_Type === 'Material Supplier' && r.Delivery_Available !== 'No delivery')
    list.push('Delivery_Time');
  if (r.Partner_Type === 'Professional' && r.Profession === 'Architect')
    list.push('License_Details');
  return list;
}

// ---------------------------------------------------------------------------
// Web app entry points
// ---------------------------------------------------------------------------

/** Health check only. Never returns registration data. */
function doGet(e) {
  return json_({ ok: true, service: 'abhiyantri-setu-partner-registration', version: 1 });
}

/** Receives one registration from the website's server. */
function doPost(e) {
  try {
    var body = e && e.postData && e.postData.contents;
    if (!body) return fail_('BAD_REQUEST', 'Empty request.');
    if (body.length > CONFIG.MAX_BODY_CHARS) return fail_('TOO_LARGE', 'The photos are too large.');

    var data;
    try {
      data = JSON.parse(body);
    } catch (err) {
      return fail_('BAD_REQUEST', 'The request is not valid JSON.');
    }
    if (!data || typeof data !== 'object') return fail_('BAD_REQUEST', 'Invalid request.');

    var secret = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET');
    if (!secret || !safeEqual_(String(data.secret || ''), secret)) {
      return fail_('UNAUTHORIZED', 'This request is not allowed.');
    }
    if (!underRateLimit_()) return fail_('BUSY', 'Too many registrations right now.');

    var check = validateRegistration(data);
    if (!check.ok)
      return fail_('VALIDATION', 'Some details are missing or incorrect.', {
        fields: check.errors,
      });

    var saved = savePartnerRegistration(check.record, data.submissionKey);
    if (!saved.ok) return json_(saved);

    // The registration is already safe in the sheet, so a photo problem never loses it.
    saved.photosSaved = saved.repeat ? 0 : savePhotos_(saved.registrationId, data.photos);
    return json_(saved);
  } catch (err) {
    console.error(err && err.stack ? err.stack : err);
    return fail_('SERVER_ERROR', 'The registration could not be saved.');
  }
}

function json_(value) {
  return ContentService.createTextOutput(JSON.stringify(value)).setMimeType(
    ContentService.MimeType.JSON,
  );
}

function fail_(code, message, extra) {
  var out = { ok: false, code: code, message: message };
  if (extra) for (var k in extra) out[k] = extra[k];
  return json_(out);
}

function safeEqual_(a, b) {
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** A simple ceiling for the whole form, so a script cannot flood the sheet. */
function underRateLimit_() {
  var cache = CacheService.getScriptCache();
  var key = 'rate-' + Math.floor(Date.now() / 60000);
  var count = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(count), 120);
  return count <= CONFIG.MAX_PER_MINUTE;
}

// ---------------------------------------------------------------------------
// Setup
// ---------------------------------------------------------------------------

/** Run once from the editor. Safe to run again: it never deletes data or changes the secret. */
function setup() {
  var ss = getSpreadsheet_();
  if (ss.getName() !== CONFIG.SPREADSHEET_NAME) ss.rename(CONFIG.SPREADSHEET_NAME);
  initializeSheets();
  getPhotoFolder_();

  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('SHARED_SECRET')) {
    props.setProperty(
      'SHARED_SECRET',
      (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''),
    );
  }
  console.log('Setup complete. Sheet: ' + ss.getUrl());
  console.log('PARTNER_SHEETS_SECRET=' + props.getProperty('SHARED_SECRET'));
}

function getSpreadsheet_() {
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) return active;
  var id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (id) return SpreadsheetApp.openById(id);
  throw new Error(
    'Open this script from the Google Sheet (Extensions > Apps Script), or set SPREADSHEET_ID.',
  );
}

/** Creates any missing tab or column. Existing rows and columns are left alone. */
function initializeSheets() {
  var ss = getSpreadsheet_();
  if (ss.getSpreadsheetTimeZone() !== CONFIG.TIMEZONE) ss.setSpreadsheetTimeZone(CONFIG.TIMEZONE);
  Object.keys(HEADERS).forEach(function (name) {
    var sheet = ss.getSheetByName(name);
    var isNew = !sheet;
    if (isNew) sheet = ss.insertSheet(name);
    if (name === SHEETS.DASHBOARD) return;
    var changed = ensureHeaders_(sheet, HEADERS[name]);
    if (isNew || changed) formatSheet_(sheet, name);
  });
  updateDashboard();
}

function ensureHeaders_(sheet, headers) {
  var width = sheet.getLastColumn();
  var current = width ? sheet.getRange(1, 1, 1, width).getValues()[0].map(String) : [];
  var missing = headers.filter(function (h) {
    return current.indexOf(h) === -1;
  });
  if (!missing.length) return false;
  var needed = width + missing.length;
  if (sheet.getMaxColumns() < needed) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), needed - sheet.getMaxColumns());
  }
  sheet.getRange(1, width + 1, 1, missing.length).setValues([missing]);
  return true;
}

function formatSheet_(sheet, name) {
  var cols = columnMap_(sheet);
  var rows = sheet.getMaxRows();
  var width = sheet.getLastColumn();
  sheet.setFrozenRows(1);
  sheet
    .getRange(1, 1, 1, width)
    .setFontWeight('bold')
    .setBackground('#0B1F4D')
    .setFontColor('#FFFFFF');

  // Everything is stored as text, or Sheets would turn "1-10" into a date and drop leading zeros.
  sheet.getRange(2, 1, rows - 1, width).setNumberFormat('@');
  ['Timestamp', 'Registration_Date', 'Approval_Date'].forEach(function (h) {
    if (cols[h]) sheet.getRange(2, cols[h], rows - 1, 1).setNumberFormat('dd-mmm-yyyy hh:mm');
  });
  if (cols.Reward_Amount)
    sheet.getRange(2, cols.Reward_Amount, rows - 1, 1).setNumberFormat('#,##0');

  var lists = {};
  if (name === SHEETS.REGISTRATIONS) {
    lists = {
      Registration_Status: REGISTRATION_STATUSES,
      Verification_Status: VERIFICATION_STATUSES,
    };
    // Filter buttons: category, area, date, source, status.
    if (sheet.getFilter()) sheet.getFilter().remove();
    sheet.getRange(1, 1, rows, width).createFilter();
  } else if (name === SHEETS.VERIFICATION) {
    lists = {
      Mobile_Verification: CHECK_STATUSES,
      Identity_Verification: CHECK_STATUSES,
      Address_Verification: CHECK_STATUSES,
      Reference_Verification: CHECK_STATUSES,
      Skill_Assessment: CHECK_STATUSES,
      Final_Approval: ['PENDING', 'APPROVED', 'REJECTED'],
    };
  } else if (name === SHEETS.EXECUTIVES) {
    lists = { Active_Status: ['ACTIVE', 'INACTIVE'] };
  } else if (name === SHEETS.REFERRALS) {
    lists = {
      First_Job_Status: ['PENDING', 'COMPLETED'],
      Reward_Status: ['PENDING', 'APPROVED', 'PAID', 'NOT_ELIGIBLE'],
    };
  }
  Object.keys(lists).forEach(function (h) {
    var rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(lists[h], true)
      .setAllowInvalid(false)
      .build();
    sheet.getRange(2, cols[h], rows - 1, 1).setDataValidation(rule);
  });

  if (name === SHEETS.REGISTRATIONS) {
    // Assigned_Executive picks from the Field_Executives tab.
    var execs = getSpreadsheet_().getSheetByName(SHEETS.EXECUTIVES);
    if (execs) {
      sheet
        .getRange(2, cols.Assigned_Executive, rows - 1, 1)
        .setDataValidation(
          SpreadsheetApp.newDataValidation()
            .requireValueInRange(execs.getRange('B2:B200'), true)
            .setAllowInvalid(true)
            .build(),
        );
    }
  }
}

/** Header name -> column number, so your team can add or move columns safely. */
function columnMap_(sheet) {
  var map = {};
  var width = sheet.getLastColumn();
  if (!width) return map;
  sheet
    .getRange(1, 1, 1, width)
    .getValues()[0]
    .forEach(function (h, i) {
      if (h !== '' && !map[h]) map[h] = i + 1;
    });
  return map;
}

function readRows_(sheet) {
  var last = sheet.getLastRow();
  if (last < 2) return [];
  var values = sheet.getRange(1, 1, last, sheet.getLastColumn()).getValues();
  var headers = values[0];
  return values.slice(1).map(function (row, i) {
    var o = { _row: i + 2 };
    headers.forEach(function (h, c) {
      if (h !== '' && !(h in o)) o[h] = row[c];
    });
    return o;
  });
}

function appendRecord_(sheet, record) {
  var cols = columnMap_(sheet);
  var row = [];
  for (var i = 0; i < sheet.getLastColumn(); i++) row.push('');
  Object.keys(record).forEach(function (h) {
    if (cols[h]) row[cols[h] - 1] = record[h];
  });
  var at = sheet.getLastRow() + 1;
  if (at > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 200);
  sheet.getRange(at, 1, 1, row.length).setValues([row]);
  return at;
}

// ---------------------------------------------------------------------------
// Validation and sanitising
// ---------------------------------------------------------------------------

/** Text that Sheets or Excel could run as a formula gets a leading apostrophe. */
function sanitize_(value, maxLength) {
  if (value === null || value === undefined) return '';
  var text = Array.isArray(value) ? value.join(', ') : String(value);
  text = text
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLength || 200);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

/** Ten-digit Indian mobile number, or '' when invalid. */
function normalizeMobile_(value) {
  var d = String(value === null || value === undefined ? '' : value).replace(/\D/g, '');
  if (d.length === 12 && d.indexOf('91') === 0) d = d.slice(2);
  else if (d.length === 11 && d.charAt(0) === '0') d = d.slice(1);
  return /^[6-9]\d{9}$/.test(d) ? d : '';
}

/** Checks everything again on the server. Returns { ok, record } or { ok: false, errors }. */
function validateRegistration(data) {
  var input = data.fields && typeof data.fields === 'object' ? data.fields : {};
  var errors = {};
  var record = {};

  CLIENT_FIELDS.forEach(function (h) {
    record[h] = sanitize_(input[h], LONG_FIELDS[h]);
  });

  // Only the first version of the form asked for a PIN code.
  var old = record.PIN_Code !== '';
  var types = old ? OLD_PARTNER_TYPES : PARTNER_TYPES;
  if (types.indexOf(record.Partner_Type) === -1) errors.Partner_Type = 'INVALID';
  if (record.Full_Name.length < 2) errors.Full_Name = 'REQUIRED';

  record.Mobile_Number = normalizeMobile_(input.Mobile_Number);
  if (!record.Mobile_Number) errors.Mobile_Number = 'INVALID';
  ['WhatsApp_Number', 'Reference_Mobile'].forEach(function (h) {
    var given = String(input[h] || '').trim();
    record[h] = given ? normalizeMobile_(given) : '';
    if (given && !record[h]) errors[h] = 'INVALID';
  });

  if (old && !/^[1-9]\d{5}$/.test(record.PIN_Code)) errors.PIN_Code = 'INVALID';
  if (!record.Service_Areas) errors.Service_Areas = 'REQUIRED';
  if (input.Age_Confirmed !== true) errors.Age_Confirmed = 'REQUIRED';
  if (input.Consent !== true) errors.Consent = 'REQUIRED';
  if (!old)
    requiredFields_(record).forEach(function (h) {
      if (!record[h]) errors[h] = 'REQUIRED';
    });

  record.Age_Confirmed = 'YES';
  record.Consent = 'YES';
  record.City = record.City || 'Greater Noida';
  record.Acquisition_Source = record.Acquisition_Source || 'Direct';

  return Object.keys(errors).length ? { ok: false, errors: errors } : { ok: true, record: record };
}

/** Finds an earlier registration with this mobile number, or null. */
function checkDuplicateMobile(mobile) {
  var sheet = getSpreadsheet_().getSheetByName(SHEETS.REGISTRATIONS);
  if (!sheet) return null;
  var wanted = normalizeMobile_(mobile);
  var rows = readRows_(sheet);
  for (var i = 0; i < rows.length; i++) {
    if (wanted && normalizeMobile_(rows[i].Mobile_Number) === wanted) return rows[i];
  }
  return null;
}

// ---------------------------------------------------------------------------
// Saving
// ---------------------------------------------------------------------------

/** AS-GN-YYYYMMDD-0001. Call only while holding the script lock. */
function generateRegistrationId(now) {
  var day = Utilities.formatDate(now || new Date(), CONFIG.TIMEZONE, 'yyyyMMdd');
  var prefix = CONFIG.ID_PREFIX + '-' + day + '-';
  var highest = 0;
  readRows_(getSpreadsheet_().getSheetByName(SHEETS.REGISTRATIONS)).forEach(function (r) {
    var id = String(r.Registration_ID);
    if (id.indexOf(prefix) === 0) highest = Math.max(highest, Number(id.slice(prefix.length)) || 0);
  });
  // The stored counter keeps a number from being reused after someone deletes a row.
  var props = PropertiesService.getScriptProperties();
  var stored = String(props.getProperty('LAST_ID') || '').split(':');
  if (stored[0] === day) highest = Math.max(highest, Number(stored[1]) || 0);
  var next = highest + 1;
  props.setProperty('LAST_ID', day + ':' + next);
  return prefix + ('000' + next).slice(next > 9999 ? -String(next).length : -4);
}

function savePartnerRegistration(record, submissionKey) {
  var key = /^[\w-]{8,64}$/.test(String(submissionKey || '')) ? String(submissionKey) : '';
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(CONFIG.LOCK_WAIT_MS)) {
    return { ok: false, code: 'BUSY', message: 'Many people are registering right now.' };
  }
  try {
    var ss = getSpreadsheet_();
    var missing = Object.keys(HEADERS).some(function (n) {
      return !ss.getSheetByName(n);
    });
    if (missing) initializeSheets();
    var sheet = ss.getSheetByName(SHEETS.REGISTRATIONS);
    if (ensureHeaders_(sheet, HEADERS[SHEETS.REGISTRATIONS]))
      formatSheet_(sheet, SHEETS.REGISTRATIONS);

    var existing = checkDuplicateMobile(record.Mobile_Number);
    if (existing) {
      // Same form sent twice (for example the network dropped before the reply): same answer.
      if (key && String(existing.Submission_Key) === key) return success_(existing, true);
      // Says nothing about the earlier registration, since anyone can type a number here.
      return {
        ok: false,
        code: 'DUPLICATE_MOBILE',
        message: 'This mobile number is already registered.',
      };
    }

    var now = new Date();
    var row = {};
    Object.keys(record).forEach(function (h) {
      row[h] = record[h];
    });
    row.Timestamp = now;
    row.Registration_ID = generateRegistrationId(now);
    row.Registration_Status = 'REGISTERED';
    row.Verification_Status = 'PENDING';
    row.Submission_Key = key;
    appendRecord_(sheet, row);
    SpreadsheetApp.flush();

    // The follow-up tabs must not turn a saved registration into an error.
    attempt_(function () {
      appendRecord_(ss.getSheetByName(SHEETS.VERIFICATION), {
        Timestamp: now,
        Registration_ID: row.Registration_ID,
        Mobile_Verification: 'PENDING',
        Identity_Verification: 'PENDING',
        Address_Verification: 'PENDING',
        Reference_Verification: row.Reference_Mobile ? 'PENDING' : 'NOT_REQUIRED',
        Skill_Assessment: 'PENDING',
        Final_Approval: 'PENDING',
      });
    });
    attempt_(function () {
      handleReferralTracking(row);
    });
    attempt_(updateDashboard);
    SpreadsheetApp.flush();
    return success_(row, false);
  } finally {
    lock.releaseLock();
  }
}

function success_(row, repeat) {
  return {
    ok: true,
    repeat: repeat,
    registrationId: String(row.Registration_ID),
    name: String(row.Full_Name),
    partnerType: String(row.Partner_Type),
    category: String(row.Primary_Category || row.Partner_Type),
    registeredAt: new Date(row.Timestamp).toISOString(),
  };
}

function attempt_(fn) {
  try {
    fn();
  } catch (err) {
    console.error(err && err.stack ? err.stack : err);
  }
}

/** Adds a Referral_Tracking row when the partner came through a referral link or code. */
function handleReferralTracking(row) {
  var code = String(row.Referral_ID || '').trim();
  if (!code) return;
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(SHEETS.REFERRALS);
  var same = function (v) {
    return String(v).trim().toUpperCase() === code.toUpperCase();
  };

  // Fill in the referrer when the code is one we know: an earlier referral, a partner or a field executive.
  var name = '';
  var mobile = '';
  readRows_(sheet).forEach(function (r) {
    if (same(r.Referral_ID) && r.Referrer_Name) {
      name = r.Referrer_Name;
      mobile = r.Referrer_Mobile;
    }
  });
  if (!name)
    readRows_(ss.getSheetByName(SHEETS.REGISTRATIONS)).forEach(function (r) {
      if (same(r.Partner_ID) || same(r.Registration_ID)) {
        name = r.Full_Name;
        mobile = r.Mobile_Number;
      }
    });
  if (!name)
    readRows_(ss.getSheetByName(SHEETS.EXECUTIVES)).forEach(function (r) {
      if (same(r.Executive_ID)) {
        name = r.Executive_Name;
        mobile = r.Mobile;
      }
    });

  appendRecord_(sheet, {
    Referral_ID: code,
    Referrer_Name: sanitize_(name),
    Referrer_Mobile: sanitize_(mobile),
    Referred_Partner_ID: row.Registration_ID,
    Registration_Date: row.Timestamp,
    Verification_Status: 'PENDING',
    First_Job_Status: 'PENDING',
    Reward_Status: 'PENDING',
  });
}

// ---------------------------------------------------------------------------
// Photos (private Google Drive folder)
// ---------------------------------------------------------------------------

function getPhotoFolder_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('PHOTO_FOLDER_ID');
  if (id) {
    try {
      return DriveApp.getFolderById(id);
    } catch (err) {
      console.warn('Photo folder not found, creating a new one.');
    }
  }
  var folder = DriveApp.createFolder(CONFIG.PHOTO_FOLDER_NAME);
  props.setProperty('PHOTO_FOLDER_ID', folder.getId());
  return folder;
}

/** Saves JPEG photos and writes their links to the row. Returns how many were saved. */
function savePhotos_(registrationId, photos) {
  if (!Array.isArray(photos) || !photos.length) return 0;
  var profile = '';
  var work = [];
  photos.slice(0, CONFIG.MAX_PHOTOS).forEach(function (p, i) {
    attempt_(function () {
      var data = String((p && p.data) || '');
      // "/9j/" is how every base64 JPEG starts; nothing else is accepted.
      if (data.indexOf('/9j/') !== 0 || data.length > CONFIG.MAX_PHOTO_CHARS) return;
      var kind = p.kind === 'profile' ? 'profile' : 'work';
      var name = registrationId + '-' + kind + '-' + (i + 1) + '.jpg';
      var file = getPhotoFolder_().createFile(
        Utilities.newBlob(Utilities.base64Decode(data), 'image/jpeg', name),
      );
      if (kind === 'profile') profile = file.getUrl();
      else work.push(file.getUrl());
    });
  });
  if (!profile && !work.length) return 0;

  attempt_(function () {
    var sheet = getSpreadsheet_().getSheetByName(SHEETS.REGISTRATIONS);
    var cols = columnMap_(sheet);
    var lock = LockService.getScriptLock();
    lock.waitLock(CONFIG.LOCK_WAIT_MS);
    try {
      var row = findRow_(sheet, 'Registration_ID', registrationId);
      if (!row) return;
      if (profile) sheet.getRange(row, cols.Profile_Photo).setValue(profile);
      if (work.length) sheet.getRange(row, cols.Portfolio_Links).setValue(work.join('\n'));
    } finally {
      lock.releaseLock();
    }
  });
  return (profile ? 1 : 0) + work.length;
}

function findRow_(sheet, header, value) {
  var rows = readRows_(sheet);
  for (var i = 0; i < rows.length; i++)
    if (String(rows[i][header]) === String(value)) return rows[i]._row;
  return 0;
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------

function updateDashboard() {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName(SHEETS.DASHBOARD) || ss.insertSheet(SHEETS.DASHBOARD);
  var rows = readRows_(ss.getSheetByName(SHEETS.REGISTRATIONS)).filter(function (r) {
    return r.Registration_ID !== '';
  });
  var count = function (header, value) {
    return rows.filter(function (r) {
      return r[header] === value;
    }).length;
  };

  var summary = [
    ['Total Registrations', rows.length],
    ['Campaign Target', CONFIG.CAMPAIGN_TARGET],
    ['Remaining to Target', Math.max(0, CONFIG.CAMPAIGN_TARGET - rows.length)],
    [
      'Verification Pending',
      count('Verification_Status', 'PENDING') + count('Verification_Status', 'IN_PROGRESS'),
    ],
    ['Verified Partners', count('Verification_Status', 'VERIFIED')],
    ['Active Partners', count('Registration_Status', 'ACTIVE')],
  ];
  // One count per segment, after the campaign totals.
  var segments = PARTNER_TYPES.map(function (type) {
    return [type, count('Partner_Type', type)];
  });
  var known = segments.reduce(function (sum, x) {
    return sum + x[1];
  }, 0);
  if (rows.length > known) segments.push(['Earlier form', rows.length - known]);
  summary.splice.apply(summary, [3, 0].concat(segments));

  var categories = tally_(
    rows.map(function (r) {
      // Everything the partner ticked, so one partner can count in several categories.
      var picked = [r.Work_Or_Services, r.Product_Categories, r.Equipment_Categories, r.Profession]
        .join(',')
        .split(/\s*,\s*/)
        .filter(String);
      return picked.length ? picked : [r.Primary_Category || 'Not given'];
    }),
  );
  var areas = tally_(
    rows.map(function (r) {
      return String(r.Service_Areas)
        .split(/\s*,\s*/)
        .filter(String);
    }),
  );
  var sources = tally_(
    rows.map(function (r) {
      return [r.Acquisition_Source || 'Direct'];
    }),
  );
  var days = {};
  rows.forEach(function (r) {
    if (!(r.Timestamp instanceof Date)) return;
    var d = Utilities.formatDate(r.Timestamp, CONFIG.TIMEZONE, 'yyyy-MM-dd');
    days[d] = (days[d] || 0) + 1;
  });
  var daily = Object.keys(days)
    .sort()
    .reverse()
    .slice(0, 60)
    .map(function (d) {
      return [d, days[d]];
    });

  sheet.clear();
  sheet
    .getRange(1, 1)
    .setValue(CONFIG.SPREADSHEET_NAME)
    .setFontSize(14)
    .setFontWeight('bold')
    .setFontColor('#0B1F4D');
  sheet
    .getRange(2, 1)
    .setValue(
      'Updated ' + Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'dd MMM yyyy, hh:mm a'),
    );
  [
    ['Summary', summary],
    ['Category (a partner can have several)', categories],
    ['Area (a partner can serve several)', areas],
    ['Date', daily],
    ['Source', sources],
  ].forEach(function (block, i) {
    var col = 1 + i * 3;
    sheet
      .getRange(4, col, 1, 2)
      .setValues([[block[0], 'Count']])
      .setFontWeight('bold')
      .setBackground('#0B1F4D')
      .setFontColor('#FFFFFF');
    if (block[1].length) {
      sheet.getRange(5, col, block[1].length, 1).setNumberFormat('@');
      sheet.getRange(5, col, block[1].length, 2).setValues(
        block[1].map(function (r) {
          return [sanitize_(r[0]), r[1]];
        }),
      );
    }
    sheet.setColumnWidth(col, 230);
  });
}

function tally_(lists) {
  var totals = {};
  lists.forEach(function (list) {
    list.forEach(function (v) {
      totals[v] = (totals[v] || 0) + 1;
    });
  });
  return Object.keys(totals)
    .map(function (k) {
      return [k, totals[k]];
    })
    .sort(function (a, b) {
      return b[1] - a[1] || (a[0] < b[0] ? -1 : 1);
    });
}

// ---------------------------------------------------------------------------
// Admin tools (inside the sheet only, for people you share the sheet with)
// ---------------------------------------------------------------------------

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Setu Partners')
    .addItem('Refresh dashboard', 'updateDashboard')
    .addItem('Approve selected partner', 'approveSelected')
    .addItem('Export visible rows to CSV', 'exportCsv')
    .addSeparator()
    .addItem('Repair missing tabs or columns', 'initializeSheets')
    .addToUi();
}

/** Keeps tabs in step when your team changes a status by hand. */
function onEdit(e) {
  if (!e || !e.range) return;
  var sheet = e.range.getSheet();
  var name = sheet.getName();
  if (name !== SHEETS.REGISTRATIONS && name !== SHEETS.VERIFICATION) return;
  var cols = columnMap_(sheet);
  var touches = function (h) {
    return cols[h] >= e.range.getColumn() && cols[h] <= e.range.getLastColumn();
  };
  var first = Math.max(2, e.range.getRow());
  var last = Math.min(e.range.getLastRow(), sheet.getLastRow());

  if (name === SHEETS.VERIFICATION && touches('Final_Approval')) {
    for (var r = first; r <= last; r++) {
      var id = sheet.getRange(r, cols.Registration_ID).getValue();
      var decision = sheet.getRange(r, cols.Final_Approval).getValue();
      if (id)
        setVerification_(id, { APPROVED: 'VERIFIED', REJECTED: 'REJECTED' }[decision] || 'PENDING');
    }
    updateDashboard();
  } else if (name === SHEETS.REGISTRATIONS && touches('Verification_Status')) {
    for (var q = first; q <= last; q++) {
      var regId = sheet.getRange(q, cols.Registration_ID).getValue();
      if (regId)
        setVerification_(
          regId,
          sheet.getRange(q, cols.Verification_Status).getValue() || 'PENDING',
        );
    }
    updateDashboard();
  } else if (name === SHEETS.REGISTRATIONS && touches('Registration_Status')) {
    updateDashboard();
  }
}

/** Writes one verification decision to all three tabs, and issues a Partner_ID once verified. */
function setVerification_(registrationId, status) {
  var ss = getSpreadsheet_();
  var regs = ss.getSheetByName(SHEETS.REGISTRATIONS);
  var regCols = columnMap_(regs);
  var row = findRow_(regs, 'Registration_ID', registrationId);
  if (!row) return '';
  regs.getRange(row, regCols.Verification_Status).setValue(status);

  var partnerId = String(regs.getRange(row, regCols.Partner_ID).getValue());
  if (status === 'VERIFIED' && !partnerId) {
    var highest = 0;
    readRows_(regs).forEach(function (r) {
      var id = String(r.Partner_ID);
      if (id.indexOf(CONFIG.PARTNER_ID_PREFIX) === 0)
        highest = Math.max(highest, Number(id.split('-').pop()) || 0);
    });
    partnerId = CONFIG.PARTNER_ID_PREFIX + '-' + ('0000' + (highest + 1)).slice(-5);
    regs.getRange(row, regCols.Partner_ID).setValue(partnerId);
  }

  var ver = ss.getSheetByName(SHEETS.VERIFICATION);
  var verCols = columnMap_(ver);
  var verRow = findRow_(ver, 'Registration_ID', registrationId);
  if (verRow) {
    ver.getRange(verRow, verCols.Partner_ID).setValue(partnerId);
    ver
      .getRange(verRow, verCols.Final_Approval)
      .setValue({ VERIFIED: 'APPROVED', REJECTED: 'REJECTED' }[status] || 'PENDING');
    ver.getRange(verRow, verCols.Approval_Date).setValue(status === 'VERIFIED' ? new Date() : '');
  }

  var refs = ss.getSheetByName(SHEETS.REFERRALS);
  var refCols = columnMap_(refs);
  readRows_(refs).forEach(function (r) {
    if (
      r.Referred_Partner_ID === registrationId ||
      (partnerId && r.Referred_Partner_ID === partnerId)
    ) {
      refs.getRange(r._row, refCols.Verification_Status).setValue(status);
      if (partnerId) refs.getRange(r._row, refCols.Referred_Partner_ID).setValue(partnerId);
    }
  });
  return partnerId;
}

function approveSelected() {
  var ui = SpreadsheetApp.getUi();
  var sheet = SpreadsheetApp.getActiveSheet();
  var row = sheet.getActiveRange().getRow();
  if (sheet.getName() !== SHEETS.REGISTRATIONS || row < 2) {
    ui.alert('Select a partner row in the ' + SHEETS.REGISTRATIONS + ' tab first.');
    return;
  }
  var cols = columnMap_(sheet);
  var id = sheet.getRange(row, cols.Registration_ID).getValue();
  var name = sheet.getRange(row, cols.Full_Name).getValue();
  if (!id) return;
  if (
    ui.alert('Mark ' + name + ' (' + id + ') as verified?', ui.ButtonSet.YES_NO) !== ui.Button.YES
  )
    return;
  var partnerId = setVerification_(id, 'VERIFIED');
  updateDashboard();
  ui.alert('Verified. Partner ID: ' + partnerId);
}

/** One CSV cell, with formula characters escaped again because Excel opens CSV files too. */
function csvCell_(value) {
  var text =
    value instanceof Date
      ? Utilities.formatDate(value, CONFIG.TIMEZONE, 'yyyy-MM-dd HH:mm')
      : String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = "'" + text;
  return /[",\n\r]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

/** Saves the rows left visible by the current filter as a CSV in the owner's private Drive. */
function exportCsv() {
  var sheet = getSpreadsheet_().getSheetByName(SHEETS.REGISTRATIONS);
  var last = sheet.getLastRow();
  var values = sheet.getRange(1, 1, last, sheet.getLastColumn()).getValues();
  var lines = values
    .filter(function (_, i) {
      return i === 0 || !sheet.isRowHiddenByFilter(i + 1);
    })
    .map(function (r) {
      return r.map(csvCell_).join(',');
    });
  var stamp = Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'yyyy-MM-dd-HHmm');
  // The leading BOM makes Excel show Hindi text correctly.
  var file = DriveApp.createFile(
    'partner-registrations-' + stamp + '.csv',
    '\ufeff' + lines.join('\r\n'),
    'text/csv',
  );
  SpreadsheetApp.getUi().alert(
    lines.length - 1 + ' rows exported. Open the file in Google Drive:\n' + file.getUrl(),
  );
}

/**
 * IT Team Holiday Awards: ballot collector.
 * Paste this into Extensions > Apps Script in your Google Sheet, then Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone). See README for the full steps.
 *
 * What this guarantees, no matter what anyone does in their browser:
 *  - Anyone can ADD a ballot; nobody can read the Sheet except you (it stays private to your Google account).
 *  - One ballot per name: a second ballot under the same name is refused.
 *  - Ballots are refused after the deadline below.
 *  - The time is stamped here by Google, not by the voter's computer.
 */
const DEADLINE = new Date('2026-12-18T15:00:00Z'); // Dec 18, 2026, 10:00 AM Eastern
const SHEET_NAME = 'Ballots';
const AWARDS = ['north', 'elf', 'sleigh', 'cocoa', 'flake'];
const HEADERS = ['Sealed at', 'Voter',
  'The North Star', 'Clutch Elf', 'Sleigh Team MVP', 'Hot Cocoa Award', 'The Snowflake',
  'Why: North Star', 'Why: Clutch Elf', 'Why: Sleigh MVP', 'Why: Hot Cocoa', 'Why: Snowflake'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) { sh.appendRow(HEADERS); sh.setFrozenRows(1); }
  return sh;
}
const clean_ = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);
const safe_ = v => /^[=+\-@]/.test(v) ? "'" + v : v;   // stop text being read as a formula
const key_ = v => clean_(v, 60).toLowerCase();
const json_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

function hasVoted_(sh, name) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return false;
  const k = key_(name);
  return sh.getRange(2, 2, n, 1).getValues().some(r => key_(String(r[0]).replace(/^'/, '')) === k);
}

// GET ?check=Name  -> { voted: true/false }  (lets the page say "this name already voted")
function doGet(e) {
  const name = clean_(e && e.parameter && e.parameter.check, 60);
  if (!name) return json_({ ok: true });
  return json_({ voted: hasVoted_(sheet_(), name), open: new Date() < DEADLINE });
}

// POST { name, picks: {north,...}, notes: {north,...} }  -> { ok } or { ok:false, error }
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    if (new Date() >= DEADLINE) return json_({ ok: false, error: 'closed' });
    const d = JSON.parse(e.postData.contents || '{}');
    const name = clean_(d.name, 60);
    if (name.length < 3 || !/\S+\s+\S+/.test(name)) return json_({ ok: false, error: 'name' });
    const picks = d.picks || {}, notes = d.notes || {};
    const row = AWARDS.map(a => safe_(clean_(picks[a], 60)));
    if (!row.some(Boolean)) return json_({ ok: false, error: 'empty' });
    const sh = sheet_();
    if (hasVoted_(sh, name)) return json_({ ok: false, error: 'already' });
    sh.appendRow([new Date(), safe_(name), ...row, ...AWARDS.map(a => safe_(clean_(notes[a], 280)))]);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'server' });
  } finally {
    lock.releaseLock();
  }
}

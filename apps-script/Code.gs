/**
 * IT Team Holiday Awards: ballot collector.
 * Paste this into Extensions > Apps Script in your Google Sheet, then Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone). See README for the full steps.
 *
 * What this guarantees, no matter what anyone does in their browser:
 *  - Anyone can ADD a ballot; nobody can read the Sheet except you (it stays private to your Google account).
 *  - One ballot per person: a second ballot under the same or a matching name is refused
 *    (see "Name matching" below).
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
const json_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);

// ---------- Name matching ----------
// Treats these as the same person: different capitals/spacing/accents, "Last, First", a middle name or
// initial, a first initial ("J Barnes"), short forms ("Josh"/"Joshua"), common nicknames ("Dave"/"David"),
// and one surname of a two-part last name ("Pedro Jimenez" / "Pedro Jimenez Feliciano").
const NICK = [
  ['abby','abigail','abbie'], ['alex','alexander','alexandra','alexis'], ['andy','andrew','drew'],
  ['ben','benjamin','benny'], ['bill','william','will','billy','liam'], ['bob','robert','rob','bobby','robbie'],
  ['chris','christopher','christine','christina','kris'], ['dan','daniel','danny'], ['dave','david'],
  ['ed','edward','eddie','ted'], ['jim','james','jimmy','jamie'], ['joe','joseph','joey'],
  ['jon','jonathan','john','johnny','jack'], ['kate','katie','katherine','kathryn','catherine','kat','cathy','kathy','katy'],
  ['liz','elizabeth','beth','betsy','lizzie','eliza'], ['matt','matthew'], ['mike','michael','mick'],
  ['nick','nicholas','nicolas','nico'], ['pat','patrick','patricia','patty'], ['peg','margaret','maggie','meg','peggy'],
  ['rick','richard','rich','ricky','dick'], ['sam','samuel','samantha','sammy'], ['steve','steven','stephen'],
  ['sue','susan','suzanne','susie'], ['ted','theodore','teddy'], ['tom','thomas','tommy'],
  ['tony','anthony'], ['vicky','victoria','tori'], ['zach','zachary','zack']
];
const NICK_GROUP = {};
NICK.forEach((g, i) => g.forEach(n => { (NICK_GROUP[n] = NICK_GROUP[n] || []).push(i); }));

function parts_(raw) {
  let s = String(raw || '').replace(/^'/, '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (s.indexOf(',') > -1) { const [last, first] = s.split(','); s = (first || '') + ' ' + last; }  // "Barnes, Jeremy"
  const w = s.replace(/[^a-z\s\-']/g, ' ').replace(/['\u2019]/g, '').replace(/-/g, ' ').split(/\s+/).filter(Boolean)
    .filter(x => !/^(jr|sr|ii|iii|iv|mr|mrs|ms|dr)$/.test(x));
  if (w.length < 2) return null;
  return { first: w[0], last: w.slice(1).filter(x => x.length > 1) };  // drop middle initials
}
function firstsMatch_(a, b) {
  if (a === b) return true;
  if (a.length === 1 || b.length === 1) return a[0] === b[0];          // initial
  if (a.length >= 3 && b.length >= 3 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return true; // Josh/Joshua
  const ga = NICK_GROUP[a] || [], gb = NICK_GROUP[b] || [];
  return ga.some(g => gb.indexOf(g) > -1);                              // Dave/David
}
function lastsMatch_(A, B) {
  if (!A.length || !B.length) return false;
  if (A[A.length - 1] === B[B.length - 1]) return true;                 // same final surname
  return A.some(x => x.length > 2 && B.indexOf(x) > -1);                // shared surname part
}
function samePerson_(x, y) {
  const a = parts_(x), b = parts_(y);
  if (!a || !b) return false;
  return firstsMatch_(a.first, b.first) && lastsMatch_(a.last, b.last);
}
function hasVoted_(sh, name) {
  const n = sh.getLastRow() - 1;
  if (n < 1) return false;
  return sh.getRange(2, 2, n, 1).getValues().some(r => samePerson_(r[0], name));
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

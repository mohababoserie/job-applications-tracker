// Add new jobs to tracker.csv and rebuild README.md + data.json (the website's data).
//
// Usage (from the repo root):  node agent/update_site.js [new_jobs.json]
//   new_jobs.json : array of jobs to add, e.g.
//     [{"job_id":"bayt-123","title":"...","company":"...","location":"Cairo, Egypt","posted":"2026-12-08",
//       "score":82,"status":"shortlisted","link":"https://...","notes":"why it fits / why skipped"}]
//   Jobs whose job_id is already in tracker.csv are ignored, so nothing is ever added twice.
//   Existing rows are never changed or removed.
// Commit and push are left to the caller.

const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..');
const TRACKER = path.join(REPO, 'tracker.csv');
const COLS = ['job_id', 'date_found', 'title', 'company', 'location', 'country', 'posted', 'score', 'status', 'applied', 'link', 'notes'];
const STATUSES = ['shortlisted', 'tailored', 'applied', 'interview', 'offer', 'rejected', 'withdrawn', 'skipped'];

// ---------- CSV ----------
function parseCSV(text) {
  const rows = []; let row = []; let f = ''; let q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { f += '"'; i++; }
      else if (c === '"') q = false;
      else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n') { row.push(f.replace(/\r$/, '')); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f !== '' || row.length) { row.push(f.replace(/\r$/, '')); rows.push(row); }
  const head = rows.shift();
  return rows.filter((r) => r.some((x) => x !== '')).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])));
}
const cell = (v) => { const s = v == null ? '' : String(v).replace(/\r?\n/g, ' '); return /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
const toCSV = (rows) => [COLS.join(','), ...rows.map((r) => COLS.map((c) => cell(r[c])).join(','))].join('\n') + '\n';

function countryOf(loc) {
  const l = (loc || '').toLowerCase();
  if (/egypt|cairo|alexandria|giza|october/.test(l)) return 'Egypt';
  if (/ksa|saudi|riyadh|jeddah|dammam|khobar|kharj|qatif/.test(l)) return 'KSA';
  if (/uae|dubai|abu dhabi|sharjah/.test(l)) return 'UAE';
  if (/qatar|doha/.test(l)) return 'Qatar';
  if (/kuwait/.test(l)) return 'Kuwait';
  if (/oman|muscat/.test(l)) return 'Oman';
  if (/bahrain|manama/.test(l)) return 'Bahrain';
  return 'Other';
}

// ---------- add new jobs ----------
const tracker = parseCSV(fs.readFileSync(TRACKER, 'utf8'));
const have = new Set(tracker.map((r) => r.job_id));
const today = new Date().toISOString().slice(0, 10);
const newFile = process.argv[2];
let added = 0;
if (newFile) {
  const incoming = JSON.parse(fs.readFileSync(newFile, 'utf8'));
  if (!Array.isArray(incoming)) throw new Error('new jobs file must be a JSON array');
  for (const j of incoming) {
    const id = String(j.job_id || '').trim();
    if (!id || have.has(id)) continue;
    if (!/^https?:\/\//i.test(j.link || '')) { console.warn(`skipped ${id}: link must start with http(s)`); continue; }
    const status = STATUSES.includes(j.status) ? j.status : 'shortlisted';
    const score = j.score === '' || j.score == null || isNaN(Number(j.score)) ? '' : Math.round(Number(j.score));
    tracker.push({
      job_id: id, date_found: j.date_found || today, title: j.title || '', company: j.company || '',
      location: j.location || '', country: j.country || countryOf(j.location), posted: j.posted || '',
      score, status, applied: '', link: j.link, notes: j.notes || '',
    });
    have.add(id); added++;
  }
}
for (const r of tracker) if (!r.country) r.country = countryOf(r.location);
fs.writeFileSync(TRACKER, toCSV(tracker));
console.log(`added ${added} new job(s); tracker has ${tracker.length}`);

// ---------- README ----------
const LABEL = { shortlisted: 'Shortlisted', tailored: 'CV ready', applied: 'Applied', interview: 'Interview', offer: 'Offer', rejected: 'Rejected', withdrawn: 'Withdrawn', skipped: 'Skipped' };
const md = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const byScore = (a, b) => (Number(b.score) || 0) - (Number(a.score) || 0);
const n = (list) => tracker.filter((r) => list.includes(r.status)).length;
const table = (rows, withApplied) => {
  if (!rows.length) return '_None yet._\n';
  const head = withApplied
    ? '| Status | Applied | Role | Company | Location | Score | Post |\n|---|---|---|---|---|---:|---|\n'
    : '| Score | Role | Company | Location | Status | Posted | Post |\n|---:|---|---|---|---|---|---|\n';
  return head + rows.map((r) => withApplied
    ? `| ${LABEL[r.status] || r.status} | ${md(r.applied) || '—'} | ${md(r.title)} | ${md(r.company)} | ${md(r.location)} | ${md(r.score) || '—'} | [Open](${r.link}) |`
    : `| ${md(r.score) || '—'} | ${md(r.title)} | ${md(r.company)} | ${md(r.location)} | ${LABEL[r.status] || r.status} | ${md(r.posted)} | [Open](${r.link}) |`).join('\n') + '\n';
};
const now = new Date();
const stamp = now.toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
const sent = tracker.filter((r) => ['applied', 'interview', 'offer'].includes(r.status)).sort((a, b) => String(b.applied).localeCompare(String(a.applied)));
const open = tracker.filter((r) => ['shortlisted', 'tailored'].includes(r.status)).sort(byScore);
const closed = tracker.filter((r) => ['rejected', 'withdrawn'].includes(r.status)).sort(byScore);
const skipped = tracker.filter((r) => r.status === 'skipped').sort(byScore);

const readme = `# Job applications tracker

B2B / project **Sales Manager** roles in **building materials**: Egypt first, then Gulf and other jobs open to Egyptian candidates.
New matches are added every day by a job-search agent; statuses are updated as applications move on.

**Live site: https://mohababoserie.github.io/job-applications-tracker/**

_Last updated: ${stamp}_

| Open matches | CV ready | Sent | Interviews | Offers |
|:---:|:---:|:---:|:---:|:---:|
| ${n(['shortlisted', 'tailored'])} | ${n(['tailored'])} | ${n(['applied', 'interview', 'offer', 'rejected', 'withdrawn'])} | ${n(['interview', 'offer'])} | ${n(['offer'])} |

- **Open matches**: shortlisted, or tailored CV and cover letter ready.
- **Sent**: applied, including those that later moved on or closed.
- **Score**: fit out of 100 (title, industry, experience, location, requirements, freshness). See [agent/criteria.md](agent/criteria.md).

## Applications in progress
${table(sent, true)}
## Open matches (not applied yet)
${table(open, false)}
## Closed
${table(closed, true)}
<details>
<summary>Skipped jobs (${skipped.length})</summary>

${table(skipped, false)}
</details>

---
Full data: [tracker.csv](tracker.csv) (GitHub shows it as a searchable table).
`;
fs.writeFileSync(path.join(REPO, 'README.md'), readme);

// ---------- data.json (website) ----------
const jobs = tracker.map((r) => Object.fromEntries(COLS.map((c) => [c, c === 'score' ? (r.score === '' ? null : Number(r.score)) : (r[c] || '')])));
fs.writeFileSync(path.join(REPO, 'data.json'), JSON.stringify({ updated: now.toISOString(), jobs }, null, 1) + '\n');
console.log('README.md and data.json rebuilt');

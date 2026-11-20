// Counts, in the visible text of each live tour page, the strings the A1 change removes and adds.
// Usage: node a1-live.mjs <repo-root> [base-url]
import fs from 'fs';
import path from 'path';
const root = process.argv[2];
const base = process.argv[3] ?? 'https://javavolcano-touroperator.com';
const dir = path.join(root, '2-product-and-commercial-core/tour-products');
const NEEDLES = {
  oldSafety: 'coordinates the required Ijen health screening before the climb',
  oldFitness: 'a physician screens every guest beforehand',
  oldLabel: 'required health-screening process',
  oldRequirement: 'Pre-hike health screening for Ijen trekking',
  newLabel: 'ready for Ijen’s entry preparation|ready for Ijen\'s entry preparation',
  keptAnswerFirst: 'JVTO includes the screening for every guest',
  keptBookingRow: 'Ijen health screening required before crater-zone access',
};
const visible = (html) => html.replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const count = (text, needle) => needle.split('|').reduce((n, s) => n + text.split(s).length - 1, 0);
const rows = [];
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.product-contract.json')).sort()) {
  const c = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  const route = '/' + c.slug.replace(/^\//, '');
  const res = await fetch(base + route, { headers: { 'cache-control': 'no-cache' } });
  const text = visible(await res.text());
  const row = { route, status: res.status, ijen: c.health_requirements?.includes_ijen === true };
  for (const [k, v] of Object.entries(NEEDLES)) row[k] = count(text, v);
  rows.push(row);
}
const keys = Object.keys(NEEDLES);
const sum = (rs) => Object.fromEntries(keys.map((k) => [k, rs.reduce((n, r) => n + r[k], 0)]));
console.log(JSON.stringify({ base, pages: rows.length, non200: rows.filter((r) => r.status !== 200).length, ijenPages: rows.filter((r) => r.ijen).length, totalsIjen: sum(rows.filter((r) => r.ijen)), totalsNonIjen: sum(rows.filter((r) => !r.ijen)), rows }, null, 1));

// Adds meta.navLabel + meta.navOrder to the why-jvto and policy menu pages (owner decision 2026-11-20).
// Text insertion after the meta "title" line, so the rest of each file stays byte-identical.
import fs from 'fs'; import path from 'path';
const root = process.argv[2]; const K = '1-knowledge-and-evidence-core';
const plan = [
  ['why-jvto/index', 'Why JVTO', 1], ['why-jvto/the-jvto-difference', 'The JVTO Difference', 2], ['why-jvto/reviews', 'Reviews', 3],
  ['why-jvto/our-story', 'Our Story', 4], ['why-jvto/our-team', 'Our Team', 5], ['why-jvto/community-standards', 'Community Standards', 6],
  ['policies/index', 'Policy Hub', 1], ['policies/booking-payment-cancellation', 'Booking, Payment & Cancellation', 2],
  ['policies/inclusions-exclusions', 'Inclusions & Exclusions', 3], ['policies/privacy', 'Privacy & Data Protection', 4],
];
for (const [rel, label, order] of plan) {
  const f = path.join(root, K, rel + '.source.json'); const raw = fs.readFileSync(f, 'utf8');
  if (raw.includes('"navLabel"')) throw new Error(rel + ': already has navLabel');
  const nl = raw.includes('\r\n') ? '\r\n' : '\n';
  const metaAt = raw.indexOf('"meta": {'); const titleAt = raw.indexOf('    "title": ', metaAt);
  const eol = raw.indexOf(nl, titleAt);
  if (metaAt < 0 || titleAt < 0 || eol < 0) throw new Error(rel + ': meta.title line not found');
  const out = raw.slice(0, eol + nl.length) + `    "navLabel": ${JSON.stringify(label)},${nl}    "navOrder": ${order},${nl}` + raw.slice(eol + nl.length);
  const j = JSON.parse(out);
  if (j.meta.navLabel !== label || j.meta.navOrder !== order) throw new Error(rel + ': fields did not land in meta');
  fs.writeFileSync(f, out); console.log('ok', rel, label, order);
}

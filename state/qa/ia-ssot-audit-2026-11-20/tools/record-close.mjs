// Closes two backlog items with the numbers measured 2026-11-20.
import fs from 'fs';
const f = process.argv[2] + '/state/goals.json';
const raw = fs.readFileSync(f, 'utf8'); const g = JSON.parse(raw);
const ser = o => JSON.stringify(o, null, 2).replace(/\n/g, '\r\n') + '\r\n';
if (ser(g) !== raw) throw new Error('goals.json does not round-trip');
const p = g.backlog.find(b => b.id === 'verify-jvto-propertyid-leaks-field-name');
p.status = 'closed 2026-11-20 - not reproduced: 0 propertyID values "registry_url" or "value" in the five verify-jvto schema-output files and 0 in the production JSON-LD of /verify-jvto (values found: SHA-256, KTA, SIP, TDUP, Sprin, STR, Kemenkumham decree)';
const a = g.backlog.find(b => b.id === 'ia-ssot-audit-2026-11-20');
a.status = 'open - owner answers only';
a.evidence = 'Done 2026-11-20: 26 Page_ID plus the 5 /verify-jvto routes traced; three of four audit rule contradictions gone; /privacy-policy redirects; menu names of why-jvto and policy live in the page sources; stacked narrative measured on 69 production pages; fact-retrievability benchmark 97.5% on page with 0 critical facts missing; GA4 baseline stored. Left: the owner answers in state/qa/ia-ssot-audit-2026-11-20/approval-list.md (five repeated-narrative items, three legacy 404 URLs, three naming items, Search Console access). Not measurable with any tool here: CTA zoning and section order.';
fs.writeFileSync(f, ser(g)); console.log('ok');

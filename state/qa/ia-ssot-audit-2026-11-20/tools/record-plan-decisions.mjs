// Records the two decisions approved with the single execution plan (2026-11-20) and updates the audit backlog item.
import fs from 'fs';
const f = process.argv[2] + '/state/goals.json';
const raw = fs.readFileSync(f, 'utf8'); const g = JSON.parse(raw);
const ser = o => JSON.stringify(o, null, 2).replace(/\n/g, '\r\n') + '\r\n';
if (ser(g) !== raw) throw new Error('goals.json does not round-trip');
const note = 'Plan approved by the owner 2026-11-20 (C:/Users/JAVA VOLCANO/.claude/plans/pasted-content-id-73eb-berikut-adalah-robust-aho.md). Evidence: state/qa/ia-ssot-audit-2026-11-20/.';
const add = [
  { id: 'single-execution-order-2026-11-20', date: '2026-11-20',
    decision: 'For the IA-audit follow-up work (stacked narrative on the live site, one home for menu names, the /verify-jvto trace, baseline metrics and the fact-retrievability benchmark) the order of the 2026-11-20 plan is the only order. It replaces the "no other page family until P8" clause of travel-guide-pilot-order, the nav-debt order in the jvto-web handoff of 2026-10-21 and in STATUS TYPED_TEXT_NEXT_DEBT, and the benchmark item of "Sesi D" in the handoff of 2026-11-19. The travel-guide pilot is closed; P4, P7 and P8 are not continued as separate packages. Pushes are authorised by the plan when every gate of a package is green, ekosistem first, then jvto-web.',
    why: 'Measured 2026-11-20: eight places where existing documents gave different orders or scopes for the same work; the pilot handoff was already marked superseded on 2026-10-21 but no decision closed it.', note },
  { id: 'menu-names-live-in-page-sources', date: '2026-11-20',
    decision: 'The menu name and position of every why-jvto and policy page are meta.navLabel and meta.navOrder in the page source, as travel-guide already does. Names: Why JVTO, The JVTO Difference, Reviews, Our Story, Our Team, Community Standards; Policy Hub, Booking, Payment & Cancellation, Inclusions & Exclusions, Privacy & Data Protection. Crew profile pages carry no menu name.',
    why: 'Measured 2026-11-20: jvto-web typed these menus in five arrays that disagreed (two policy labels, the why-jvto order and first label). scripts/test/travel-guide-nav-names.test.mjs now holds all three families.', note },
];
for (const d of add) if (g.decisions.some(x => x.id === d.id)) throw new Error('exists ' + d.id);
g.decisions.push(...add);
const b = g.backlog.find(x => x.id === 'ia-ssot-audit-2026-11-20');
b.evidence = b.evidence.replace('Open: (1) add the /privacy-policy redirect in jvto-web (decision privacy-policy-legacy-url-redirects);', 'Done 2026-11-20: /privacy-policy returns 308 to /policy/privacy on production (jvto-web df868287). Open:').replace(' (4) the trace files live in the untracked folder .audit/ and have no tracked home yet.', ' The trace files and tools are in state/qa/ia-ssot-audit-2026-11-20/.');
fs.writeFileSync(f, ser(g)); console.log('decisions', g.decisions.length);

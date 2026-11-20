// Appends the six E2 owner decisions (approved 2026-11-20) and one backlog item to state/goals.json.
// Keeps the file's exact serialization: 2-space indent, CRLF, trailing CRLF. Refuses to run twice.
import fs from 'fs';
const f = 'D:/jvto-ekosistem/state/goals.json';
const raw = fs.readFileSync(f, 'utf8');
const g = JSON.parse(raw);
const ser = o => JSON.stringify(o, null, 2).replace(/\n/g, '\r\n') + '\r\n';
if (ser(g) !== raw) throw new Error('goals.json does not round-trip; not touching it');
const note = 'Audit folder "JVTO - Audit Arsitektur Informasi & SSOT Master (2026)" (Drive export 2026-11-20). Trace and measurements: .audit/discovery/layer-trace.md, e1-recheck-results.md, consolidation-and-goal-map.md. Handoff state/handoff-2026-11-20-ia-ssot-audit.md.';
const D = (id, decision, why) => ({ id, date: '2026-11-20', decision, why, note });
const decisions = [
  D('ia-audit-travel-guide-keeps-eleven-guides',
    '/travel-guide/police-escort-for-groups and /travel-guide/rijik-monthly-closure stay as their own pages. The 301 merges proposed by the 2026-11-20 IA audit (TG-11 into safety-on-tours, TG-12 into weather-and-closures) are not carried out.',
    'Decision travel-guide-pilot-order (2026-10-18) already fixes the family as hub plus 11 guides. Measured 2026-11-20: both routes have their own *.source.json, an entry in route-output-index.json, are served by travel-guide/[slug]/page.tsx and return HTTP 200; check:single-home reports 0 new groups for the family. Audit figures: 35 and 58 GA4 sessions in 90 days, 0 GSC clicks.'),
  D('privacy-policy-legacy-url-redirects',
    'The legacy URL /privacy-policy gets a permanent redirect to /policy/privacy in jvto-web next.config.ts. This is an owner-approved exception to the jvto-web guardrail "no new 301s".',
    'Measured 2026-11-20: https://javavolcano-touroperator.com/privacy-policy returns 404; no page.tsx, no redirect rule and no occurrence of the string in jvto-web src. The audit records 17 GA4 sessions in 90 days landing on it.'),
  D('verify-jvto-is-the-next-page-family',
    '/verify-jvto (hub plus legal, police-safety, press-recognition, history-artifacts) is the next page family to be traced with the same L1-L7 method, after the three audited clusters.',
    'The audit names /verify-jvto as pillar 2 of its four-pillar model but gives it no Page_ID, so it is outside the 26-page trace. It is the home of the evidence that the other three clusters cite.'),
  D('review-permalinks-stay-indexed',
    'The /why-jvto/reviews/[id] permalinks stay indexable. The noindex proposed by the 2026-11-20 IA audit is not applied.',
    'Standing owner rule: evidence is woven and maximised for readers and AI, never pruned. The review permalinks (271 routes in route-output-index.json) are the review corpus. Audit figures: 171 URLs indexed, 160 with 0 clicks.'),
  D('policy-hub-precedence-shown-twice-until-gate-changes',
    'The Document Precedence list on /policy stays visible in both places (official body text and the page-content block) for now. Neither side is removed until the jvto-web deploy gate that requires every /policy body_md to be visible is changed first.',
    'Measured 2026-11-20: the heading appears twice in the visible text of /policy; the source holds it in payload.body_md and payload.pageContent.precedence, both with the same 5 tiers. jvto-web deploy.yml runs audit:ecosystem-visible-content after build, so dropping one side turns the deploy red.'),
  D('six-questions-block-stays-on-its-pages',
    'The "Six questions to ask any operator" evidence block stays on the pages that show it, including the policy pages. The removal proposed by the 2026-11-20 IA audit is not carried out.',
    'Measured 2026-11-20: one data home (evidence-amplification/governance.json) and one web component (components/evidence/TravelerQuestions.tsx); visible on 6 of 12 sampled pages. It is repeated display of one source, not repeated authoring, and it puts evidence beside the claims it supports.')
];
for (const d of decisions) if (g.decisions.some(x => x.id === d.id)) throw new Error('already recorded: ' + d.id);
g.decisions.push(...decisions);
const bid = 'ia-ssot-audit-2026-11-20';
if (g.backlog.some(b => b.id === bid)) throw new Error('backlog item exists');
g.backlog.push({
  id: bid,
  title: 'IA & SSOT audit of 2026-11-20: what is left after the layer trace and the E1 re-measurement',
  status: 'open',
  evidence: '26 Page_ID traced on 2026-11-20 (jvto-ekosistem 94c3553c, jvto-web 5aec52a4 local): 22 match all layers, TG-11 and TG-12 are served although the audit planned a 301, WHY-07 already redirects to /verify-jvto, /privacy-policy returns 404. E1: three of the four rule contradictions in the audit are gone from source and production (flight disruption, precedence 5 vs 4 tiers, credit transfer). Open: (1) add the /privacy-policy redirect in jvto-web (decision privacy-policy-legacy-url-redirects); (2) trace the /verify-jvto family (decision verify-jvto-is-the-next-page-family); (3) audit claims not yet measured: cross-cluster duplication, MECE role boundaries, heading order, CTA zoning; (4) the trace files live in the untracked folder .audit/ and have no tracked home yet.',
  note
});
g.updated = '2026-11-20';
fs.writeFileSync(f, ser(g));
console.log('decisions', g.decisions.length, 'backlog', g.backlog.length);

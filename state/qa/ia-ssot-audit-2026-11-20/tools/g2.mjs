// G2: Archify architecture IR, two columns (ekosistem domains vs jvto-web routes) for the 26 Page_ID.
import fs from 'fs';
const [, , outJson, outHtml, quality] = process.argv;
const G = 'emphasis', R = 'security';
const K1 = '1-knowledge-and-evidence-core';
const groups = [
  ['1-knowledge-and-evidence-core (input)', [
    ['tg-index', 'travel-guide/index.source.json', 'TG-01', 'database'],
    ['tg-guides', 'travel-guide/*.source.json (11)', 'TG-02 to TG-12', 'database'],
    ['why-index', 'why-jvto/index.source.json', 'WHY-01', 'database'],
    ['why-diff', 'why-jvto/the-jvto-difference.source.json', 'WHY-02', 'database'],
    ['why-reviews', 'why-jvto/reviews.source.json', 'WHY-03', 'database'],
    ['platforms', 'review-platforms.json', 'credentials-and-public-evidence/', 'database'],
    ['reviews-json', 'reviews.json', 'credentials-and-public-evidence/', 'database'],
    ['why-story', 'why-jvto/our-story.source.json', 'WHY-04', 'database'],
    ['why-team', 'why-jvto/our-team.source.json', 'WHY-05', 'database'],
    ['why-crew', 'why-jvto/our-team-*.source.json (11)', 'WHY-05A', 'database'],
    ['people-json', 'people.json + crew-reviews.json', 'people-and-crew/', 'database'],
    ['why-comm', 'why-jvto/community-standards.source.json', 'WHY-06', 'database'],
    ['pol-index', 'policies/index.source.json', 'POL-01', 'database'],
    ['pol-bpc', 'policies/booking-payment-cancellation', 'POL-02 .source.json', 'database'],
    ['pol-ie', 'policies/inclusions-exclusions', 'POL-03 .source.json', 'database'],
    ['pol-priv', 'policies/privacy.source.json', 'POL-04', 'database']]],
  ['2-product-and-commercial-core (input)', [['d2', '94 files: products, pricing, itineraries', 'not read by the 26 pages', 'database']]],
  ['3-booking-and-journey-core (input)', [['d3', '24 files: booking, payments, travelers', 'not read by the 26 pages', 'database']]],
  ['4-operations-core (input)', [['d4', '32 files: crew, vehicles, readiness', 'not read by the 26 pages', 'database']]],
  ['5-experience-engine (output)', [
    ['d5-index', 'manifests/route-output-index.json', '339 routes', 'cloud'],
    ['d5-web', 'public-website/pages/*.website-output', 'one per route', 'cloud'],
    ['d5-claims', 'claim-registry.public.output.json', 'evidence-amplification/', 'cloud'],
    ['d5-ld', 'json-ld/pages/*.schema-output.json', 'one per route', 'cloud']]]];
const web = [
  ['p-tg', 'travel-guide/page.tsx', 'TG-01 /travel-guide', 'frontend'],
  ['p-tg-slug', 'travel-guide/[slug]/page.tsx', 'TG-02 to TG-12 (11 slugs)', 'frontend'],
  ['p-why', 'why-jvto/page.tsx', 'WHY-01 /why-jvto', 'frontend'],
  ['p-diff', 'why-jvto/the-jvto-difference/page.tsx', 'WHY-02', 'frontend'],
  ['p-reviews', 'why-jvto/reviews/page.tsx', 'WHY-03', 'frontend'],
  ['p-review-id', 'why-jvto/reviews/[id]/page.tsx', 'WHY-03A (271 routes)', 'frontend'],
  ['p-story', 'why-jvto/our-story/page.tsx', 'WHY-04', 'frontend'],
  ['p-team', 'why-jvto/our-team/page.tsx', 'WHY-05', 'frontend'],
  ['p-crew', 'why-jvto/our-team/[slug]/page.tsx', 'WHY-05A (11 routes)', 'frontend'],
  ['p-comm', 'why-jvto/community-standards/page.tsx', 'WHY-06', 'frontend'],
  ['p-pol', 'policy/page.tsx', 'POL-01 /policy', 'frontend'],
  ['p-bpc', 'policy/booking-payment-cancellation', 'POL-02 page.tsx', 'frontend'],
  ['p-ie', 'policy/inclusions-exclusions/page.tsx', 'POL-03', 'frontend'],
  ['p-priv', 'policy/privacy/page.tsx', 'POL-04', 'frontend'],
  ['p-why07', 'WHY-07 /why-jvto/proof-transparency', 'next.config.ts redirect to /verify-jvto', 'external'],
  ['p-pol05', 'POL-05 /privacy-policy', 'no page.tsx, no redirect rule', 'external'],
  ['w-gap', 'No reader among the 26 pages', 'red link target', 'security'],
  ['w-slugs', 'guideRoutes.ts + sitemap.ts', 'route list consumers', 'backend'],
  ['w-reader', 'ecosystemContent/website.ts', 'getEcosystemWebsitePage', 'backend'],
  ['w-claims', 'ecosystemContent/claimEvidence.ts', 'loadClaimEvidence', 'backend'],
  ['w-ld', 'seo/PageJsonLdCombined.tsx', 'JSON-LD emitter', 'backend']];
const E = [
  ['tg-index', 'p-tg', 'owns', G], ['tg-guides', 'p-tg-slug', 'owns', G], ['why-index', 'p-why', 'owns', G], ['why-diff', 'p-diff', 'owns', G],
  ['why-reviews', 'p-reviews', 'owns', G], ['reviews-json', 'p-review-id', 'reviews.ts', G], ['reviews-json', 'p-reviews', '', G],
  ['why-story', 'p-story', 'owns', G], ['why-team', 'p-team', 'owns', G], ['why-crew', 'p-crew', 'owns', G],
  ['people-json', 'p-crew', 'people.ts', G], ['people-json', 'p-team', '', G],
  ['why-comm', 'p-comm', 'owns', G], ['platforms', 'p-reviews', 'reviewPlatforms.ts', G],
  ['pol-index', 'p-pol', 'owns', G], ['pol-bpc', 'p-bpc', 'owns', G], ['pol-ie', 'p-ie', 'owns', G], ['pol-priv', 'p-priv', 'owns', G],
  ['d2', 'w-gap', '', R], ['d3', 'w-gap', '', R], ['d4', 'w-gap', '', R],
  ['d5-index', 'w-slugs', 'route list', G], ['d5-web', 'w-reader', '/api/website/page', G], ['d5-claims', 'w-claims', '/api/file', G], ['d5-ld', 'w-ld', '/api/schema/page', G]];
const deg = {}; for (const [f, t] of E) { deg[f] = (deg[f] || 0) + 1; deg[t] = (deg[t] || 0) + 1; }
const H = id => Math.max(54, 32 + 14 * ((deg[id] || 1) - 1) + 8);
const comps = [], bounds = []; const PX = 50, WX = 840, LW = 320, RW = 320; let y = 70;
const leftY = {};
for (const [gl, nodes] of groups) {
  const ids = [];
  for (const [id, l, s, t] of nodes) { comps.push({ id, type: t, label: l, sublabel: s, pos: [PX, y], size: [LW, H(id)] }); leftY[id] = y; ids.push(id); y += H(id) + 14; }
  bounds.push({ kind: 'security-group', label: gl, wraps: ids, pad: 12 }); y += 46;
}
// right column: align each web node with the left node that owns it where possible
const align = { 'p-tg': 'tg-index', 'p-tg-slug': 'tg-guides', 'p-why': 'why-index', 'p-diff': 'why-diff', 'p-reviews': 'why-reviews', 'p-review-id': 'reviews-json', 'p-story': 'why-story', 'p-team': 'why-team', 'p-crew': 'why-crew', 'p-comm': 'why-comm', 'p-pol': 'pol-index', 'p-bpc': 'pol-bpc', 'p-ie': 'pol-ie', 'p-priv': 'pol-priv', 'w-gap': 'd3', 'w-slugs': 'd5-index', 'w-reader': 'd5-web', 'w-claims': 'd5-claims', 'w-ld': 'd5-ld' };
let wy = 70;
for (const [id, l, s, t] of web) {
  const want = align[id] ? leftY[align[id]] : wy;
  const yy = Math.max(want, wy);
  comps.push({ id, type: t, label: l, sublabel: s, pos: [WX, yy], size: [RW, H(id)] });
  wy = yy + H(id) + 14;
}
bounds.unshift({ kind: 'region', label: 'L2 jvto-ekosistem: 5 domains', wraps: groups.flatMap(g => g[1].map(n => n[0])), pad: 30 });
bounds.push({ kind: 'region', label: 'L3 jvto-web: src/app/(website) routes', wraps: web.map(w => w[0]), pad: 30 });
const spec = {
  schema_version: 1, diagram_type: 'architecture',
  meta: { title: 'L2 to L3 map for the 26 audited Page_ID', output: outHtml, quality_profile: quality, locale: 'en' },
  components: comps, boundaries: bounds,
  connections: E.map(([f, t, l, v], i) => {
    const sc = comps.find(c => c.id === f); const k = E.slice(0, i).filter(e => e[0] === f && e[2]).length;
    return { id: `e${i}-${f}-${t}`, from: f, to: t, fromSide: 'right', toSide: 'left', ...(l ? { label: l, labelAt: [PX + LW + 22 + (l.length * 5.8 + 4) / 2 + k * 125, sc.pos[1] + sc.size[1] / 2 - 18] } : {}), variant: v };
  }),
  cards: [
    { dot: 'emerald', title: 'Green: link measured', items: ['owns: the source file carries this route and route-output-index.json lists it', 'Named reader: a jvto-web file requests that ekosistem path'] },
    { dot: 'rose', title: 'Red: no link found', items: ['Domains 2, 3 and 4 are not requested by any of the 26 pages', 'WHY-07 and POL-05 have no ekosistem source file'] },
    { dot: 'cyan', title: 'Snapshot', items: ['jvto-ekosistem chore/data-hygiene 94c3553c', 'jvto-web fix/pdp-itinerary-first 5aec52a4 (local checkout, not live)', 'No app/[lang] directory exists in jvto-web'] }]
};
fs.writeFileSync(outJson, JSON.stringify(spec, null, 1)); console.log(comps.length, 'nodes', spec.connections.length, 'edges');

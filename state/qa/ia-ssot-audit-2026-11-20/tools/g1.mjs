// G1 inventory builder. Reads both repos + audit facts, writes only into D:/jvto-ekosistem/.audit/discovery.
import fs from 'fs'; import path from 'path'; import { execSync } from 'child_process';
const E = process.env.EKO_ROOT || 'D:/jvto-ekosistem', W = 'D:/jvto-web';
const BRIEF = 'E:/Users/JAVA VOLCANO/Downloads/jvto-brief-v1.3';
const OUT = E + '/.audit/discovery';
fs.mkdirSync(OUT, { recursive: true });
const sh = (c, cwd) => execSync(c, { cwd, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n').filter(Boolean);
const one = (c, cwd) => sh(c, cwd)[0];
const rd = (root, f) => fs.readFileSync(path.join(root, f), 'utf8');
const stamp = new Date().toISOString();

// ---------- ekosistem ----------
const eFiles = sh('git ls-files', E);
const domains = ['1-knowledge-and-evidence-core', '2-product-and-commercial-core', '3-booking-and-journey-core', '4-operations-core', '5-experience-engine'];
const byDomain = {};
for (const d of domains) {
  const fs_ = eFiles.filter(f => f.startsWith(d + '/'));
  const sub = {};
  for (const f of fs_) { const k = f.split('/')[1]; sub[k] = (sub[k] || 0) + 1; }
  byDomain[d] = { role: d.startsWith('5') ? 'output' : 'input', files: fs_.length, subfolders: sub };
}
const sources = eFiles.filter(f => f.endsWith('.source.json')).map(f => {
  const j = JSON.parse(rd(E, f));
  return { file: f, route: j.route ?? j.meta?.route ?? null, domain: j.domain ?? null, slug: j.slug ?? null, title: j.meta?.title ?? null };
});
const index = JSON.parse(rd(E, '5-experience-engine/manifests/route-output-index.json'));
const routes = index.routes;
const idxByDomain = {};
for (const r of routes) idxByDomain[r.domain] = (idxByDomain[r.domain] || 0) + 1;
const ekosistem = {
  generated_at: stamp, repo: E, branch: one('git rev-parse --abbrev-ref HEAD', E), head: one('git rev-parse HEAD', E),
  tracked_files: eFiles.length, domains: byDomain,
  docs_md_yaml: eFiles.filter(f => /\.(md|ya?ml)$/.test(f) && !/^(docs|archive|state)\//.test(f)),
  source_files: { count: sources.length, items: sources },
  route_output_index: { path: '5-experience-engine/manifests/route-output-index.json', generated_at: index.generated_at, count: routes.length, by_domain: idxByDomain, routes },
  product_contracts: eFiles.filter(f => f.endsWith('.product-contract.json')).length,
};
fs.writeFileSync(OUT + '/ekosistem-inventory.json', JSON.stringify(ekosistem, null, 1));

// ---------- web ----------
const wFiles = sh('git ls-files src next.config.ts', W);
const pages = wFiles.filter(f => /(^|\/)page\.tsx$/.test(f));
const pageRoute = p => { const s = p.replace('src/app/', '').replace(/\/?page\.tsx$/, '').split('/').filter(x => !/^\(.*\)$/.test(x)).join('/'); return '/' + s; };
const pageTable = pages.map(p => ({ file: p, route: pageRoute(p).replace(/\/$/, '') || '/', dynamic: /\[/.test(p) }));
const resolve = route => {
  let best = null;
  for (const { file, route: r } of pageTable) {
    const a = r.split('/'), b = route.split('/'); if (a.length !== b.length) continue;
    let ok = true, dyn = 0;
    for (let i = 0; i < a.length; i++) { if (a[i] === b[i]) continue; if (/^\[.*\]$/.test(a[i]) || /^\[.*\]$/.test(b[i])) { dyn++; continue; } ok = false; break; }
    if (ok && (!best || dyn < best.dyn)) best = { file, dyn };
  }
  return best;
};
// redirects in next.config.ts
const cfg = rd(W, 'next.config.ts'); const cfgLines = cfg.split('\n');
const cfgRedirects = [];
for (let i = 0; i < cfgLines.length; i++) {
  const m = cfgLines[i].match(/source:\s*["'`]([^"'`]+)["'`]/); if (!m) continue;
  const win = cfgLines.slice(i, i + 5).join('\n');
  const d = win.match(/destination:\s*["'`]([^"'`]+)["'`]/); const p = win.match(/permanent:\s*(true|false)/);
  if (d) cfgRedirects.push({ source: m[1], destination: d[1], permanent: p ? p[1] === 'true' : null, file: 'next.config.ts', line: i + 1 });
}
// middleware
const mwFile = wFiles.find(f => /^src\/(middleware|proxy)\.ts$/.test(f));
const mw = mwFile ? rd(W, mwFile).split('\n') : [];
const mwMap = [], mwGone = [];
let inGone = false;
for (let i = 0; i < mw.length; i++) {
  const l = mw[i];
  if (/goneUrls\s*=/.test(l)) inGone = true;
  const pair = l.match(/^\s*["'`](\/[^"'`]*)["'`]\s*:\s*["'`](\/[^"'`]*)["'`]/);
  if (pair) { mwMap.push({ source: pair[1], destination: pair[2], file: mwFile, line: i + 1 }); continue; }
  if (inGone) { const g = l.match(/^\s*["'`](\/[^"'`]*)["'`]\s*,?\s*(\/\/.*)?$/); if (g) mwGone.push({ url: g[1], line: i + 1 }); if (/^\s*\]\)?;?\s*$/.test(l) && mwGone.length) inGone = false; }
}
// readers
const readerFiles = wFiles.filter(f => /^src\/lib\/(ecosystemContent|people)\//.test(f) && /\.tsx?$/.test(f));
const readers = readerFiles.map(f => {
  const t = rd(W, f); const paths = new Set(), eps = new Set();
  for (const m of t.matchAll(/["'`]((?:[1-5]-[a-z-]+-(?:core|engine))\/[^"'`$]+)/g)) paths.add(m[1]);
  for (const m of t.matchAll(/["'`](\/api\/[a-z/]+)/g)) eps.add(m[1]);
  return { file: f, ekosistem_paths: [...paths], endpoints: [...eps] };
}).filter(r => r.ekosistem_paths.length || r.endpoints.length);
const web = {
  generated_at: stamp, repo: W, branch: one('git rev-parse --abbrev-ref HEAD', W), head: one('git rev-parse HEAD', W),
  note: 'Local checkout, not the deployed `live` branch. No app/[lang] directory exists (git ls-files | grep -F "[lang]" = 0 lines).',
  lang_segment_matches: wFiles.filter(f => f.includes('[lang]')).length,
  pages: { count: pageTable.length, items: pageTable },
  layouts: wFiles.filter(f => /(^|\/)layout\.tsx$/.test(f)),
  route_handlers: wFiles.filter(f => /(^|\/)route\.ts$/.test(f)),
  sitemaps_robots_notfound: wFiles.filter(f => /(sitemap[^/]*\.ts|robots\.ts|not-found\.tsx)$/.test(f)),
  redirects: { next_config: cfgRedirects, middleware_file: mwFile ?? null, middleware_map: mwMap, middleware_gone_410: mwGone },
  content_readers: readers,
  json_ld: { emitter: 'src/components/seo/PageJsonLdCombined.tsx', schema_reader: 'src/lib/ecosystemContent/schema.ts', exists: ['src/components/seo/PageJsonLdCombined.tsx', 'src/lib/ecosystemContent/schema.ts'].map(f => [f, wFiles.includes(f)]) },
  navigation: [
    ['src/lib/ecosystemContent/travelGuideNav.ts', 'travel-guide nav, read from ekosistem'],
    ['src/app/(website)/why-jvto/sidebarMenu.ts', 'why-jvto menu, hardcoded'],
    ['src/components/why-jvto/WhyShell.tsx', 'why-jvto nav, hardcoded'],
    ['src/app/(website)/policy/PolicyEcosystemPage.tsx', 'policy nav labels, hardcoded'],
    ['src/app/(website)/policy/sidebar.tsx', 'policy sidebar, hardcoded'],
    ['src/components/website/Footer.tsx', 'footer hrefs, hardcoded'],
    ['src/components/website/Navbar.tsx', 'header hrefs, hardcoded'],
  ].map(([file, kind]) => ({ file, kind, exists: wFiles.includes(file) })),
};
fs.writeFileSync(OUT + '/web-inventory.json', JSON.stringify(web, null, 1));

// ---------- page-id map ----------
const A = (id, slug, cluster, level, ssot, mig, planned301) => ({ id, slug, cluster, level, ssot, mig, planned301: planned301 || null });
const CENTRE = 'Ya - Pusat Utama', SUMMARY = 'Tidak - Hanya Ringkasan';
const audit = [
  A('TG-01', '/travel-guide', '/travel-guide', 1, CENTRE, 'Pisahkan'),
  A('TG-02', '/travel-guide/ijen-health-screening', '/travel-guide', 2, CENTRE, 'Pertahankan'),
  A('TG-03', '/travel-guide/packing-and-fitness', '/travel-guide', 2, CENTRE, 'Pertahankan'),
  A('TG-04', '/travel-guide/weather-and-closures', '/travel-guide', 2, CENTRE, 'Perkuat Konten'),
  A('TG-05', '/travel-guide/best-time-to-visit', '/travel-guide', 2, CENTRE, 'Pertahankan'),
  A('TG-06', '/travel-guide/booking-information', '/travel-guide', 2, SUMMARY, 'Pisahkan'),
  A('TG-07', '/travel-guide/faq', '/travel-guide', 2, SUMMARY, 'Pisahkan'),
  A('TG-08', '/travel-guide/mount-bromo-logistics', '/travel-guide', 2, CENTRE, 'Perkuat Konten'),
  A('TG-09', '/travel-guide/tumpak-sewu-logistics', '/travel-guide', 2, CENTRE, 'Perkuat Konten'),
  A('TG-10', '/travel-guide/safety-on-tours', '/travel-guide', 2, CENTRE, 'Perkuat Konten'),
  A('TG-11', '/travel-guide/police-escort-for-groups', '/travel-guide', 2, SUMMARY, 'Konsolidasi/Gabung', '/travel-guide/safety-on-tours#police-escort-groups'),
  A('TG-12', '/travel-guide/rijik-monthly-closure', '/travel-guide', 2, SUMMARY, 'Konsolidasi/Gabung', '/travel-guide/weather-and-closures#rijik-monthly-closure'),
  A('WHY-01', '/why-jvto', '/why-jvto', 1, CENTRE, 'Pisahkan'),
  A('WHY-02', '/why-jvto/the-jvto-difference', '/why-jvto', 2, CENTRE, 'Pisahkan'),
  A('WHY-03', '/why-jvto/reviews', '/why-jvto', 2, CENTRE, 'Pertahankan'),
  A('WHY-03A', '/why-jvto/reviews/[id]', '/why-jvto', 3, SUMMARY, 'Konsolidasi/Gabung'),
  A('WHY-04', '/why-jvto/our-story', '/why-jvto', 2, CENTRE, 'Pertahankan'),
  A('WHY-05', '/why-jvto/our-team', '/why-jvto', 2, CENTRE, 'Pertahankan'),
  A('WHY-05A', '/why-jvto/our-team/[nama]', '/why-jvto', 3, SUMMARY, 'Konsolidasi/Gabung'),
  A('WHY-06', '/why-jvto/community-standards', '/why-jvto', 2, CENTRE, 'Pisahkan'),
  A('WHY-07', '/why-jvto/proof-transparency', '/why-jvto', 2, SUMMARY, 'Konsolidasi/Gabung', '/verify-jvto'),
  A('POL-01', '/policy', 'Policies', 1, CENTRE, 'Pisahkan'),
  A('POL-02', '/policy/booking-payment-cancellation', 'Policies', 2, CENTRE, 'Pisahkan'),
  A('POL-03', '/policy/inclusions-exclusions', 'Policies', 2, CENTRE, 'Pisahkan'),
  A('POL-04', '/policy/privacy', 'Policies', 2, CENTRE, 'Pertahankan'),
  A('POL-05', '/privacy-policy', 'Policies', 1, SUMMARY, 'Konsolidasi/Gabung', '/policy/privacy'),
  // /verify-jvto family: not in the audit workbook (no Page_ID); ids assigned 2026-11-20 for the trace.
  A('VER-01', '/verify-jvto', '/verify-jvto', 1, 'not in audit', 'not in audit'),
  A('VER-02', '/verify-jvto/legal', '/verify-jvto', 2, 'not in audit', 'not in audit'),
  A('VER-03', '/verify-jvto/police-safety', '/verify-jvto', 2, 'not in audit', 'not in audit'),
  A('VER-04', '/verify-jvto/press-recognition', '/verify-jvto', 2, 'not in audit', 'not in audit'),
  A('VER-05', '/verify-jvto/history-artifacts', '/verify-jvto', 2, 'not in audit', 'not in audit'),
];
let crawl = [];
try { const c = JSON.parse(fs.readFileSync(BRIEF + '/live-crawl.json', 'utf8')); crawl = Array.isArray(c) ? c : (c.records || c.pages || Object.values(c).find(Array.isArray) || []); } catch (e) { crawl = []; }
const crawlByPath = new Map(crawl.map(r => [r.path ?? new URL(r.url).pathname, r]));
const ex = f => f && fs.existsSync(path.join(E, f));
const schemaTypes = f => { try { const j = JSON.parse(rd(E, f)); const g = j.json_ld?.['@graph'] || j['@graph'] || j.graph || j.schema?.['@graph'] || j.jsonLd?.['@graph'] || []; return [...new Set(g.flatMap(n => [].concat(n['@type'] || [])))]; } catch { return null; } };
const map = audit.map(a => {
  const isDyn = /\[/.test(a.slug);
  const prefix = isDyn ? a.slug.replace(/\[.*$/, '') : null;
  const famRoutes = isDyn ? routes.filter(r => r.route.startsWith(prefix)) : [];
  const idx = isDyn ? famRoutes[0] : routes.find(r => r.route === a.slug);
  const src = isDyn ? sources.filter(s => s.route && s.route.startsWith(prefix)) : sources.filter(s => s.route === a.slug);
  const pg = resolve(a.slug);
  const cfgR = cfgRedirects.filter(r => r.source === a.slug);
  const mwR = mwMap.filter(r => r.source === a.slug);
  const gone = mwGone.filter(g => g.url === a.slug);
  const inbound = [...cfgRedirects, ...mwMap].filter(r => r.destination === a.slug).map(r => `${r.source} (${r.file}:${r.line})`);
  const cr = isDyn ? crawl.filter(r => (r.path ?? '').startsWith(prefix)) : [crawlByPath.get(a.slug)].filter(Boolean);
  const dataFiles = a.id === 'WHY-03A' ? ['1-knowledge-and-evidence-core/credentials-and-public-evidence/reviews.json'].filter(ex) : a.id === 'WHY-05A' ? ['1-knowledge-and-evidence-core/people-and-crew/people.json'].filter(ex) : [];
  const l2 = src.length + dataFiles.length > 0, l3out = !!idx, l4 = !!pg, redirected = cfgR.length + mwR.length > 0;
  const labels = [];
  if (!l2 && !l3out && !l4 && !redirected) labels.push('L1_ONLY');
  else { if (!l2) labels.push('L2_MISSING'); if (redirected) labels.push('L3_REDIRECTED'); else if (!l4) labels.push('L3_MISSING'); }
  let status = 'UNVERIFIED';
  if (l2 && l3out && l4 && !redirected) status = a.planned301 ? 'MISMATCH' : 'VERIFIED';
  if (redirected || labels.includes('L1_ONLY')) status = 'OBSOLETE';
  return {
    page_id: a.id,
    L1_audit: { url_slug: a.slug, klaster: a.cluster, level_ia: a.level, status_ssot: a.ssot, rekomendasi_migrasi: a.mig, planned_301_target: a.planned301 },
    L2_ekosistem_source: { count: src.length, files: src.slice(0, 12).map(s => s.file), data_files: a.id === 'WHY-03A' ? ['1-knowledge-and-evidence-core/credentials-and-public-evidence/reviews.json'].filter(ex) : a.id === 'WHY-05A' ? ['1-knowledge-and-evidence-core/people-and-crew/people.json'].filter(ex) : [] },
    L3_ekosistem_output: isDyn ? { index_routes: famRoutes.length, example: idx ?? null } : { index_entry: idx ?? null, website_output_exists: ex(idx?.websiteOutput), schema_output_exists: ex(idx?.schemaOutput) },
    L4_web_route: pg ? { page_tsx: pg.file, kind: pg.dyn > 0 && !isDyn ? 'dynamic-segment' : isDyn ? 'dynamic-family' : 'static-folder' } : null,
    L5_redirect_live: { next_config: cfgR, middleware: mwR, gone_410: gone, inbound_redirects: inbound, crawl_2026_11_19: isDyn ? { urls_in_crawl: cr.length, statuses: [...new Set(cr.map(r => r.status))] } : (cr[0] ? { status: cr[0].status, finalUrl: cr[0].finalUrl, canonical: cr[0].canonical } : { in_crawl: false }) },
    L6_json_ld: idx?.schemaOutput ? { schema_output: idx.schemaOutput, types: schemaTypes(idx.schemaOutput) } : null,
    L7_labels: labels, L7_status_provisional: status,
  };
});
const rule = {
  labels: { L1_ONLY: 'in audit; no ekosistem source, no index entry, no page.tsx, no redirect', L2_MISSING: 'no *.source.json with this route', L3_MISSING: 'no page.tsx serves the slug and no redirect', L3_REDIRECTED: 'a redirect rule has this slug as its source', EXTERNAL: 'target is outside both repos (none of the 26 so far)' },
  status_provisional: { VERIFIED: 'source + index entry + page.tsx present, audit plans no 301', MISMATCH: 'present and served, while the audit row records a planned 301 that is not in the code', OBSOLETE: 'slug is redirected or exists in neither repo', UNVERIFIED: 'anything else; fixed in Fase 3' },
  note: 'Status describes whether the audit row matches the repos as they are. It does not say which side is right.',
};
fs.writeFileSync(OUT + '/page-id-map.json', JSON.stringify({ generated_at: stamp, ekosistem_head: ekosistem.head, web_head: web.head, web_branch: web.branch, crawl_records: crawl.length, rule, pages: map }, null, 1));

console.log('ekosistem tracked', eFiles.length, 'sources', sources.length, 'index routes', routes.length);
console.log('web pages', pageTable.length, 'cfg redirects', cfgRedirects.length, 'mw map', mwMap.length, 'mw gone', mwGone.length, 'readers', readers.length, 'crawl', crawl.length);
for (const m of map) console.log(m.page_id.padEnd(8), String(m.L2_ekosistem_source.count).padStart(3), m.L3_ekosistem_output.index_entry || m.L3_ekosistem_output.index_routes ? 'idx' : '---', (m.L4_web_route?.page_tsx || '-').replace('src/app/(website)/', ''), '|', m.L7_status_provisional, m.L7_labels.join(','), '| crawl', JSON.stringify(m.L5_redirect_live.crawl_2026_11_19).slice(0, 70));

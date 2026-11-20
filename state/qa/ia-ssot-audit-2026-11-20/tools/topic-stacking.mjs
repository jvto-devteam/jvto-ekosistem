// Topic-level stacking on the LIVE site: in how many separate sections of one page is the same topic stated?
// This is the measure for "new narrative added without removing the old". Sentence similarity cannot see it:
// the same topic restated in other words scores 0.12-0.35 Jaccard (review of 2026-11-20).
// Reads the whole <main> (or <body> without site header/footer/nav), hero included. Read-only GETs.
// Usage: node topic-stacking.mjs <routes.txt> <out.json> [origin]
import fs from 'fs';
const [, , routesFile, outFile, originArg] = process.argv;
const ORIGIN = originArg || 'https://javavolcano-touroperator.com';
const routes = fs.readFileSync(routesFile, 'utf8').split(',').map(s => s.trim()).filter(Boolean);
const TOPICS = {
  'police-led': /tourist police|police[- ]led|polpar|sprin\b|police officer|police escort/i,
  'ijen-health-screening': /health (screening|certificate|check)|medical (check|screening|certificate)|surat sehat|pulse oximet|fit[- ]to[- ]hike|screening/i,
  'licensed-legal': /\bNIB\b|\bTDUP\b|licen[sc]ed|\bAHU\b|registered (company|operator)|legal entity/i,
  'private-only': /private[- ]only|100% private|private tour|no shared|not shared|never (mixed|join)|your group only/i,
  'all-inclusive': /all[- ]inclusive|no hidden|no surprise|everything included|entrance (fees|tickets) (are )?included/i,
  'plan-b-closures': /plan[- ]b|closure|closed|rijik|volcanic (alert|activity)|weather (change|closure)/i,
  'package-credit': /package credit|lifetime (package )?credit|recovery fee|reactivat/i,
  'reviews-ratings': /trustpilot|tripadvisor|google (maps|reviews)|\d(\.\d+)? ?(\/ ?5|stars?|★)|verified reviews?/i,
};
const dec = s => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const text = h => dec(h.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
function sections(html) {
  let h = html.replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ').replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ');
  const main = h.match(/<main\b[\s\S]*<\/main>/i);
  h = main ? main[0] : h.replace(/<footer\b[\s\S]*?<\/footer>/gi, ' ');
  h = h.replace(/<nav\b[\s\S]*?<\/nav>/gi, ' ');
  // split at every h1/h2/h3: each heading opens a section that runs to the next heading
  const parts = h.split(/(?=<h[123]\b)/i);
  const out = [];
  for (const p of parts) {
    const hm = p.match(/^<h([123])\b[^>]*>([\s\S]*?)<\/h\1>/i);
    const heading = hm ? text(hm[2]) : '(before first heading)';
    const body = text(hm ? p.slice(hm[0].length) : p);
    if ((heading + body).length < 20) continue;
    out.push({ level: hm ? +hm[1] : 0, heading: heading.slice(0, 90), body });
  }
  return out;
}
const quote = (body, re) => { const m = body.match(re); if (!m) return ''; const i = Math.max(0, m.index - 70); return body.slice(i, m.index + 110).trim(); };
const result = { measured_at: new Date().toISOString(), origin: ORIGIN, rule: 'section = text from one h1/h2/h3 to the next, inside <main>, site nav removed, hero included; a section counts for a topic when its heading or body matches the topic pattern; stacked = one topic in 3 or more sections of one page', topics: Object.fromEntries(Object.entries(TOPICS).map(([k, v]) => [k, v.source])), pages: {} };
for (const r of routes) {
  let res; try { res = await fetch(ORIGIN + r, { headers: { 'user-agent': 'site-check/1.0' } }); } catch (e) { result.pages[r] = { error: String(e.message) }; continue; }
  const secs = sections(await res.text());
  const topics = {};
  for (const [name, re] of Object.entries(TOPICS)) {
    const hit = secs.filter(s => re.test(s.heading) || re.test(s.body));
    topics[name] = { sections: hit.length, where: hit.map(s => ({ heading: s.heading, quote: quote(s.heading + ' — ' + s.body, re).slice(0, 180) })) };
  }
  result.pages[r] = { status: res.status, sections: secs.length, words: secs.reduce((n, s) => n + s.body.split(' ').length, 0), topics };
}
fs.writeFileSync(outFile, JSON.stringify(result, null, 1));
const rows = [];
for (const [r, p] of Object.entries(result.pages)) if (p.topics) for (const [t, v] of Object.entries(p.topics)) if (v.sections >= 3) rows.push([r, t, v.sections, p.sections]);
rows.sort((a, b) => b[2] - a[2]);
const pagesStacked = new Set(rows.map(x => x[0])).size;
console.log(`pages ${Object.keys(result.pages).length} | pages with a topic in >=3 sections: ${pagesStacked} | (page,topic) pairs: ${rows.length}`);
const byTopic = {}; for (const x of rows) byTopic[x[1]] = (byTopic[x[1]] || 0) + 1; console.log('pairs per topic', JSON.stringify(byTopic));
for (const x of rows.slice(0, 45)) console.log(`${String(x[2]).padStart(3)} of ${String(x[3]).padStart(3)} sections | ${x[1].padEnd(22)} | ${x[0]}`);

// Stacked-narrative measure on the LIVE site: per page, text blocks that say the same thing more than once.
// Read-only GETs. Usage: node stacking-live.mjs <routes.txt (comma separated)> <out.json> [origin]
import fs from 'fs';
const [, , routesFile, outFile, originArg] = process.argv;
const ORIGIN = originArg || 'https://javavolcano-touroperator.com';
const routes = fs.readFileSync(routesFile, 'utf8').split(',').map(s => s.trim()).filter(Boolean);
const dec = s => s.replace(/&amp;/g, '&').replace(/&#x27;|&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));
const STOP = new Set('the a an and or of to in on for with by at from is are was be as it this that your our you we jvto your their its not no'.split(' '));
const words = s => s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w));
function blocks(html) {
  let h = html.replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ').replace(/<noscript\b[\s\S]*?<\/noscript>/gi, ' ');
  // page body only: drop site chrome so menus and footer are not counted as page narrative
  h = h.replace(/<header\b[\s\S]*?<\/header>/gi, ' ').replace(/<footer\b[\s\S]*?<\/footer>/gi, ' ').replace(/<nav\b[\s\S]*?<\/nav>/gi, ' ');
  const out = [];
  const re = /<(p|li|h1|h2|h3|h4|td|th|dd|dt|blockquote|figcaption|summary)\b[^>]*>([\s\S]*?)<\/\1>/gi; let m;
  while ((m = re.exec(h))) {
    const tag = m[1].toLowerCase();
    const text = dec(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (text) out.push({ tag, text, pos: m.index });
  }
  return out;
}
const sim = (a, b) => { const A = new Set(a), B = new Set(b); let i = 0; for (const w of A) if (B.has(w)) i++; return { jac: i / (A.size + B.size - i), contain: i / Math.min(A.size, B.size) }; };
const result = { measured_at: new Date().toISOString(), origin: ORIGIN, rule: 'narrative block = p/li/blockquote/dd/td with >= 8 content words; pair counted when jaccard >= 0.6, or the shorter block is >= 0.85 contained in the longer; headings counted when the same heading text appears twice', pages: {} };
for (const r of routes) {
  let res; try { res = await fetch(ORIGIN + r, { headers: { 'user-agent': 'site-check/1.0' } }); } catch (e) { result.pages[r] = { error: String(e.message) }; continue; }
  const html = await res.text(); const bl = blocks(html);
  const heads = bl.filter(b => /^h[1-4]$/.test(b.tag)).map(b => b.text);
  const headDup = [...new Set(heads.filter((t, i) => heads.indexOf(t) !== i))];
  const nar = bl.filter(b => !/^h[1-4]$/.test(b.tag)).map(b => ({ ...b, w: words(b.text) })).filter(b => b.w.length >= 8);
  const pairs = []; const seen = new Set();
  for (let i = 0; i < nar.length; i++) for (let j = i + 1; j < nar.length; j++) {
    const s = sim(nar[i].w, nar[j].w);
    const exact = nar[i].text === nar[j].text;
    if (exact || s.jac >= 0.6 || (s.contain >= 0.85 && Math.min(nar[i].w.length, nar[j].w.length) >= 10)) {
      const key = nar[i].text.slice(0, 80) + '|' + nar[j].text.slice(0, 80); if (seen.has(key)) continue; seen.add(key);
      pairs.push({ kind: exact ? 'exact' : s.jac >= 0.6 ? 'near' : 'contained', jac: +s.jac.toFixed(2), a: nar[i].text.slice(0, 220), b: nar[j].text.slice(0, 220), tags: nar[i].tag + '/' + nar[j].tag });
    }
  }
  result.pages[r] = { status: res.status, blocks: bl.length, narrative_blocks: nar.length, words: nar.reduce((s, b) => s + b.w.length, 0), heading_repeats: headDup, pairs_exact: pairs.filter(p => p.kind === 'exact').length, pairs_near: pairs.filter(p => p.kind !== 'exact').length, pairs };
}
fs.writeFileSync(outFile, JSON.stringify(result, null, 1));
const rows = Object.entries(result.pages).map(([r, v]) => [r, v.pairs_exact || 0, v.pairs_near || 0, (v.heading_repeats || []).length, v.narrative_blocks || 0, v.error || '']);
rows.sort((a, b) => (b[1] + b[2] + b[3]) - (a[1] + a[2] + a[3]));
console.log('pages', rows.length, '| with any stacking', rows.filter(x => x[1] + x[2] + x[3] > 0).length, '| exact', rows.reduce((s, x) => s + x[1], 0), 'near', rows.reduce((s, x) => s + x[2], 0), 'heading repeats', rows.reduce((s, x) => s + x[3], 0));
for (const x of rows.filter(x => x[1] + x[2] + x[3] > 0 || x[5])) console.log(`${x[0]} | exact ${x[1]} near ${x[2]} headRepeat ${x[3]} | narrative blocks ${x[4]} ${x[5]}`);

// E1 live measurement: read-only GET of public pages, visible text only.
import fs from 'fs';
const ORIGIN = 'https://javavolcano-touroperator.com';
const pages = ['/', '/policy', '/policy/booking-payment-cancellation', '/policy/inclusions-exclusions', '/travel-guide', '/travel-guide/faq', '/travel-guide/booking-information', '/travel-guide/weather-and-closures', '/why-jvto', '/why-jvto/the-jvto-difference', '/verify-jvto', '/why-jvto/our-story'];
const visible = html => html.replace(/<script\b[\s\S]*?<\/script>/gi, ' ').replace(/<style\b[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ');
const count = (t, re) => (t.match(re) || []).length;
const sentences = (t, re) => [...new Set(t.split(/(?<=[.!?])\s+/).filter(s => re.test(s)).map(s => s.trim().slice(0, 300)))];
const out = { fetched_at: new Date().toISOString(), origin: ORIGIN, pages: {} };
for (const p of pages) {
  const r = await fetch(ORIGIN + p, { headers: { 'user-agent': 'site-check/1.0' } });
  const html = await r.text(); const t = visible(html);
  out.pages[p] = {
    status: r.status, visible_chars: t.length,
    six_questions: count(t, /six questions/gi),
    document_precedence_heading: count(t, /document precedence/gi),
    precedence_word: count(t, /precedence/gi),
    flight_sentences: sentences(t, /flight/i).filter(s => /recovery|credit|50\s?%|refund|reactivat/i.test(s)),
    transfer_sentences: sentences(t, /transferab|transferred once|transfer(red)? (it )?once|second transfer|any traveler/i),
    precedence_window: (() => { const i = t.search(/document precedence/i); return i < 0 ? null : t.slice(i, i + 420); })(),
  };
}
fs.writeFileSync(new URL('./e1-live.json', import.meta.url), JSON.stringify(out, null, 1));
for (const [p, v] of Object.entries(out.pages)) {
  console.log(`${p} | ${v.status} | six=${v.six_questions} | precHeading=${v.document_precedence_heading} precWord=${v.precedence_word}`);
  for (const s of v.flight_sentences) console.log('   FLIGHT: ' + s);
  for (const s of v.transfer_sentences) console.log('   TRANSFER: ' + s);
  if (v.precedence_window) console.log('   PREC: ' + v.precedence_window.slice(0, 380));
}

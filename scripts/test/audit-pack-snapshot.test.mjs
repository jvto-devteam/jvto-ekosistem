// T00 (audit pack 2026-12-08): the production snapshot parser reads what it claims to read.
import assert from "node:assert/strict";
import { parseHtml, snapshot, AUDIT_URLS, MARKERS } from "../../state/qa/tools/audit-pack-snapshot.mjs";

const FIXTURE = `<!doctype html><html><head>
<title>Safety on JVTO Tours | Java Volcano Tour Operator</title>
<link rel="canonical" href="https://javavolcano-touroperator.com/travel-guide/safety-on-tours"/>
<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebPage"},{"@type":["TouristTrip","Product"]},{"@type":"FAQPage","mainEntity":[{"@type":"Question"},{"@type":"Question"}]}]}</script>
<script type="application/ld+json">{not json</script>
</head><body><nav><a href="/tours/from-bali">Bali</a></nav>
<main><h1>Safety on <span>JVTO</span> Tours</h1><p>Tourist Police-Led &amp; licensed.</p>
<script>self.__next_f.push(["Six questions"])</script><style>.x{}</style>
<a href="https://javavolcano-touroperator.com/tours/from-surabaya/ijen-2d1n">Ijen</a><a href="/travel-guide">Guide</a></main>
<footer>NIB 1102230032918</footer></body></html>`;

{
  const r = parseHtml(FIXTURE);
  assert.equal(r.canonical, "https://javavolcano-touroperator.com/travel-guide/safety-on-tours");
  assert.equal(r.title, "Safety on JVTO Tours | Java Volcano Tour Operator");
  assert.equal(r.h1, "Safety on JVTO Tours");
  assert.deepEqual(r.jsonLdTypes, { WebPage: 1, TouristTrip: 1, Product: 1, FAQPage: 1, Question: 2, __parseError: 1 });
  assert.equal(r.tourLinks, 2, "relative and absolute /tours/* links both count");
  // "Six questions" lives only in a <script>: it must NOT count as visible.
  assert.deepEqual(r.markers, { "Six questions": false, "Tourist Police-Led": true, "1102230032918": true });
  assert.ok(r.mainWords >= 8 && r.mainWords <= 12, `mainWords ${r.mainWords}`);
}

{
  const empty = parseHtml("<html><body>nothing</body></html>");
  assert.equal(empty.h1, null);
  assert.equal(empty.mainWords, 0);
  assert.deepEqual(empty.jsonLdTypes, {});
}

{
  // Injected fetch: redirect rows keep status + location, failures become status null (after one retry).
  let calls = 0;
  const fake = async (url) => {
    calls += 1;
    if (url.endsWith("/a")) return { status: 301, headers: new Map([["location", "/b"]]), text: async () => "" };
    if (url.endsWith("/ok")) return { status: 200, headers: new Map(), text: async () => FIXTURE };
    throw new Error("boom");
  };
  const rows = await snapshot({ base: "https://x", urls: ["/a", "/ok", "/fail"], fetchImpl: fake, concurrency: 1 });
  assert.equal(rows[0].status, 301);
  assert.equal(rows[0].location, "/b");
  assert.equal(rows[1].h1, "Safety on JVTO Tours");
  assert.equal(rows[2].status, null);
  assert.equal(calls, 4, "the failing URL is retried once");
}

assert.ok(AUDIT_URLS.length >= 70, `audit set has ${AUDIT_URLS.length} urls`);
assert.equal(new Set(AUDIT_URLS).size, AUDIT_URLS.length, "no duplicate URLs");
assert.equal(MARKERS.length, 3);

console.log("audit-pack-snapshot.test.mjs: all assertions passed");

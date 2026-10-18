import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BASELINE_PATH, findAllViolations, loadSources } from "../check-single-home.mjs";

// One fact, one home. The baseline lists the overlaps that still exist; it may only shrink.
// A new overlap (a topic written again on another page) fails here, which is what stops the pile-up.
const source = (slug, sections, faq = []) => ({ slug, content: { payload: { sections } }, faq: { payload: { items: faq } } });
const filler = "Guests must bring a valid certificate before entering the crater zone at the national park gate early each morning";

// The check must fail on a defective pair, otherwise green proves nothing.
{
  const a = source("page-a", [{ id: "s", title: "S", body_md: `${filler}. Rangers inspect it at the access point before the climb starts.` }]);
  const b = source("page-b", [{ id: "s", title: "S", body_md: `${filler}. Rangers inspect it at the access point before the climb starts.` }]);
  assert.ok(findAllViolations([a, b]).length >= 1, "the same sentence on two pages is flagged");
  const c = source("page-c", [{ id: "s", title: "S", body_md: "Dry season from May to October gives the clearest sunrise views over the caldera, while the wet months bring thick cloud and frequent rain showers across the plateau." }]);
  const d = source("page-d", [{ id: "s", title: "S", body_md: "The clearest sunrise views over the caldera come in the dry season, May to October; the wet months bring thick cloud and frequent rain showers across the plateau." }]);
  assert.ok(findAllViolations([c, d]).length >= 1, "the same topic in other words is flagged");
  const e = source("page-e", [{ id: "s", title: "S", body_md: "The route to the waterfall descends through bamboo forest on stone steps and a narrow ridge trail used by local farmers every morning." }]);
  assert.equal(findAllViolations([a, e]).length, 0, "unrelated pages are not flagged");
}

const found = findAllViolations(loadSources());
const known = new Set(JSON.parse(readFileSync(BASELINE_PATH, "utf8")).keys);
const fresh = found.filter((g) => !known.has(g.key));
assert.deepEqual(fresh.map((g) => `${g.key} ${g.where.join(" | ")}`), [], "new overlap between pages: give the topic one home and link to it from the other page");
const stale = [...known].filter((k) => !found.some((g) => g.key === k));
assert.deepEqual(stale, [], "these overlaps are gone: remove their keys from scripts/test/single-home-baseline.json (node scripts/check-single-home.mjs --write-baseline)");

console.log("travel-guide-single-home.test.mjs: all assertions passed");

import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { baselinePath, findAllViolations, findCrossFamilyViolations, loadPillarSources, loadSources } from "../check-single-home.mjs";

// One fact, one home, for every family that has pages of its own. Each family has a baseline that may
// only shrink: a new overlap fails here; an overlap that is gone must be removed from its baseline.
// /policy keeps its baseline on purpose (decision policy-pages-source-copies-are-intentional).
const FAMILIES = ["travel-guide", "why-jvto", "verify-jvto", "blog", "policies", "markets", "destinations", "contact", "isic", "tours", "home"];

// The check must fail on a defective pair, otherwise green proves nothing.
{
  const source = (slug, sections, faq = []) => ({ slug, content: { payload: { sections } }, faq: { payload: { items: faq } } });
  const filler = "Guests must bring a valid certificate before entering the crater zone at the national park gate early each morning";
  const a = source("page-a", [{ id: "s", title: "S", body_md: `${filler}. Rangers inspect it at the access point before the climb starts.` }]);
  const b = source("page-b", [{ id: "s", title: "S", body_md: `${filler}. Rangers inspect it at the access point before the climb starts.` }]);
  assert.ok(findAllViolations([a, b]).length >= 1, "the same sentence on two pages is flagged");
  const c = source("page-c", [{ id: "s", title: "S", body_md: "Dry season from May to October gives the clearest sunrise views over the caldera, while the wet months bring thick cloud and frequent rain showers across the plateau." }]);
  const d = source("page-d", [{ id: "s", title: "S", body_md: "The clearest sunrise views over the caldera come in the dry season, May to October; the wet months bring thick cloud and frequent rain showers across the plateau." }]);
  assert.ok(findAllViolations([c, d]).length >= 1, "the same topic in other words is flagged");
  const e = source("page-e", [{ id: "s", title: "S", body_md: "The route to the waterfall descends through bamboo forest on stone steps and a narrow ridge trail used by local farmers every morning." }]);
  assert.equal(findAllViolations([a, e]).length, 0, "unrelated pages are not flagged");
}

for (const family of FAMILIES) {
  const found = findAllViolations(loadSources(family));
  const file = baselinePath(family);
  const known = new Set(existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).keys : []);
  const fresh = found.filter((g) => !known.has(g.key));
  assert.deepEqual(
    fresh.map((g) => `${g.key} ${g.where.join(" | ")}`),
    [],
    `[${family}] new overlap between pages: give the topic one home and link to it from the other page`,
  );
  const stale = [...known].filter((k) => !found.some((g) => g.key === k));
  assert.deepEqual(
    stale,
    [],
    `[${family}] these overlaps are gone: run node scripts/check-single-home.mjs --family=${family} --write-baseline`,
  );
}

// Cross-family (master plan Wave 2, G6): pillar answer blocks vs travel-guide pages, baseline shrink-only.
{
  const found = findCrossFamilyViolations(loadSources("travel-guide"), loadPillarSources());
  const known = new Set(JSON.parse(readFileSync(new URL("./single-home-baseline.cross-family.json", import.meta.url), "utf8")).keys);
  assert.deepEqual(found.filter((g) => !known.has(g.key)).map((g) => `${g.key} ${g.where.join(" | ")}`), [], "[cross-family] a pillar block copies a guide sentence: summarise and link the owner page");
  assert.deepEqual([...known].filter((k) => !found.some((g) => g.key === k)), [], "[cross-family] overlaps gone: node scripts/check-single-home.mjs --cross-family --write-baseline");
  const pillar = { route: "/destinations/x", content: { payload: { sections: [{ id: "b", body_md: "Guests must bring a valid certificate before entering the crater zone at the park gate." }] } } };
  const guide = { route: "/travel-guide/y", content: { payload: { sections: [{ id: "s", body_md: "Guests must bring a valid certificate before entering the crater zone at the park gate." }] } } };
  assert.equal(findCrossFamilyViolations([guide], [pillar]).length, 1, "a pillar/guide copy is flagged");
  assert.equal(findCrossFamilyViolations([guide, { ...guide, route: "/travel-guide/z" }], []).length, 0, "guide-only duplicates belong to the family check");
}

console.log("single-home-families.test.mjs: all assertions passed");

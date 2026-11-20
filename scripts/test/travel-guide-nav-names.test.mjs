import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// One name per page: the short name and the menu position are written once, in the page's own source.
// The menu, the hub cards and the breadcrumb read them; nothing types a page name anywhere else.
// Holds for every family that has a menu: travel-guide, why-jvto and policy.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const core = "1-knowledge-and-evidence-core";

// inMenu: which pages of the family the menu lists. Crew profiles are reached from the team page, not the menu.
const families = [
  { dir: "travel-guide", hub: "/travel-guide", inMenu: () => true },
  { dir: "why-jvto", hub: "/why-jvto", inMenu: (s) => !s.route.startsWith("/why-jvto/our-team/") },
  { dir: "policies", hub: "/policy", inMenu: () => true },
];

for (const family of families) {
  const all = readdirSync(path.join(root, core, family.dir))
    .filter((name) => name.endsWith(".source.json"))
    .map((name) => readJson(`${core}/${family.dir}/${name}`));
  const sources = all.filter(family.inMenu);
  assert.ok(sources.length >= 2, `${family.dir}: no menu pages found`);

  const labels = sources.map((s) => s.meta.navLabel);
  const orders = sources.map((s) => s.meta.navOrder);
  for (const s of sources) {
    assert.ok(typeof s.meta.navLabel === "string" && s.meta.navLabel.trim(), `${s.route}: meta.navLabel is missing`);
    assert.ok(Number.isInteger(s.meta.navOrder) && s.meta.navOrder >= 1, `${s.route}: meta.navOrder is missing`);
  }
  assert.equal(new Set(labels).size, labels.length, `${family.dir}: two pages share a short name`);
  assert.equal(new Set(orders).size, orders.length, `${family.dir}: two pages share a menu position`);
  assert.equal(sources.find((s) => s.route === family.hub).meta.navOrder, 1, `${family.dir}: the hub is first in the menu`);
  for (const s of all.filter((x) => !family.inMenu(x))) {
    assert.ok(!("navLabel" in s.meta), `${s.route}: a page outside the menu carries a navLabel`);
  }

  // The rendered output carries them, which is what the web reads.
  for (const s of sources) {
    const base = s.route.split("/").filter(Boolean).join("__");
    const out = readJson(`5-experience-engine/public-website/pages/${base}.website-output.json`);
    assert.equal(out.page.navLabel, s.meta.navLabel, `${s.route}: website-output lost navLabel (run render:web-content)`);
    assert.equal(out.page.navOrder, s.meta.navOrder, `${s.route}: website-output lost navOrder`);
  }
}

// The hub's cards give each guide's teaser and tag; the name is the guide's own short name, not a copy.
const hub = readJson(`${core}/travel-guide/index.source.json`);
for (const card of hub.content.payload.pageContent.articles) {
  assert.ok(!("name" in card), `${card.slug}: the hub card types a name; it comes from the guide's navLabel`);
}

console.log("travel-guide-nav-names.test.mjs: all assertions passed");

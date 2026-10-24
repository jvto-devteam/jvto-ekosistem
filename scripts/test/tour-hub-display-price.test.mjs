import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Owner decision 2026-10-25: the price a visitor reads by default is the 2-traveller
// tier price per person, labelled "(2 travelers)". The schema AggregateOffer.lowPrice
// and the per-tier offers stay as they are; only the displayed "From" figure moves.
// A hub that says "From IDR 2.85M" while the booking card for two says 4.05M is the
// contradiction this file guards against. It also guards the hub duration range:
// Surabaya said "2D–6D" while a 1D1N package was active.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const contractsDir = path.join(root, "2-product-and-commercial-core/tour-products");
const toursDir = path.join(root, "1-knowledge-and-evidence-core/tours");
const read = (p) => JSON.parse(readFileSync(p, "utf8"));

const contracts = readdirSync(contractsDir)
  .filter((f) => f.endsWith(".product-contract.json"))
  .map((f) => ({ file: f, ...read(path.join(contractsDir, f)) }))
  .filter((c) => c.status === "active");
assert.ok(contracts.length > 0, "no active contracts found");

/** Price per person of the tier that covers two travellers. */
const twoPax = (c) => {
  const tier = (c.offers?.tiers ?? []).find((t) => t.paxMin <= 2 && (t.paxMax === 0 || t.paxMax >= 2));
  assert.ok(tier, `${c.file}: no tier covers 2 travellers`);
  return tier.pricePerPerson;
};
const millions = (n) => (n / 1_000_000).toFixed(2).replace(/\.?0+$/, "");
const label = (n) => `From IDR ${millions(n)}M/pax (2 travelers)`;

const hubs = [
  { file: "from-bali.source.json", origin: "Bali", token: "{PACKAGE_COUNT_BALI}" },
  { file: "from-surabaya.source.json", origin: "Surabaya", token: "{PACKAGE_COUNT_SURABAYA}" },
];

// (a) No hub source or rendered hub output carries the false "2D–6D" range.
{
  const files = [
    ...readdirSync(toursDir).filter((f) => f.endsWith(".source.json")).map((f) => path.join(toursDir, f)),
    ...["json-ld/pages", "public-website/pages"].flatMap((dir) =>
      ["tours", "tours__from-bali", "tours__from-surabaya"]
        .map((r) => path.join(root, "5-experience-engine", dir, `${r}.${dir.startsWith("json") ? "schema" : "website"}-output.json`))
        .filter(existsSync),
    ),
  ];
  assert.ok(files.length >= 6, `expected hub sources and outputs, found ${files.length}`);
  for (const file of files) {
    assert.ok(!readFileSync(file, "utf8").includes("2D–6D"), `${path.relative(root, file)} still says 2D–6D`);
  }
}

// (a) The range a hub states is the range of its own active contracts.
for (const { file, origin } of hubs) {
  const src = read(path.join(toursDir, file));
  const days = contracts.filter((c) => c.originCity === origin).map((c) => c.duration?.days).filter(Number.isFinite);
  const range = `${Math.min(...days)}D–${Math.max(...days)}D`;
  assert.ok(src.meta.description.includes(`Private ${range} `), `${file}: meta.description must state ${range}`);
  for (const lede of src.content.payload.lede ?? []) {
    assert.ok(lede.includes(`Private ${range} `), `${file}: payload.lede must state ${range}`);
  }
  if (origin === "Surabaya") assert.ok(range.startsWith("1D–"), "Surabaya range must start at 1D (bromo-1d1n)");
}

// (b) The hub "From" price is the lowest 2-traveller price across that hub's tours, labelled.
for (const { file, origin } of hubs) {
  const src = read(path.join(toursDir, file));
  const floor = Math.min(...contracts.filter((c) => c.originCity === origin).map(twoPax));
  assert.ok(src.meta.description.includes(label(floor)), `${file}: meta.description must say "${label(floor)}"`);
  assert.ok(src.meta.description.length <= 160, `${file}: meta.description is ${src.meta.description.length} chars`);
}

// (b) The catalogue hub keeps the {PRICE_FROM} token (resolved by jvto-web to the same
// 2-traveller floor) and never types a price.
{
  const index = read(path.join(toursDir, "index.source.json"));
  assert.ok(index.meta.answerFirst.includes("{PRICE_FROM}"), "index answerFirst lost {PRICE_FROM}");
  assert.ok(!/(IDR|USD|Rp)[ ]?[0-9]/.test(JSON.stringify(index.meta)), "index meta types a price; use {PRICE_FROM}");
}

// (b) A contract seoDescription that states a price states its own 2-traveller price.
{
  let checked = 0;
  for (const c of contracts) {
    if (!/From IDR/.test(c.seoDescription ?? "")) continue;
    checked += 1;
    assert.ok(c.seoDescription.includes(label(twoPax(c))), `${c.file}: seoDescription must say "${label(twoPax(c))}"`);
  }
  assert.ok(checked > 0, "no contract carries a 'From IDR' price: the check is vacuous");
}

// (b) llms.txt quotes the catalogue floor the same way.
{
  const llms = readFileSync(path.join(root, "public/llms.txt"), "utf8");
  const floor = Math.min(...contracts.map(twoPax));
  assert.ok(llms.includes(`${label(floor)}.`), `llms.txt must say "${label(floor)}."`);
}

// Hub copy that jvto-web used to type lives in the source; counts are tokens, not digits.
// "Not included" is the same sentence on both origin hubs, so it has one home: the
// /tours hubSharedCopy both hubs already read.
{
  const shared = read(path.join(toursDir, "index.source.json")).content.payload.pageContent.hubSharedCopy;
  assert.ok(typeof shared?.notIncluded === "string" && shared.notIncluded.length > 0, "index hubSharedCopy.notIncluded missing");
}
for (const { file, origin, token } of hubs) {
  const pc = read(path.join(toursDir, file)).content.payload.pageContent;
  assert.ok(pc.hero?.h1?.lead && pc.hero?.h1?.emphasis, `${file}: pageContent.hero.h1 {lead, emphasis} missing`);
  assert.ok(pc.hero?.lede?.includes(token), `${file}: pageContent.hero.lede must use ${token}`);
  assert.ok(!/^\d/.test(pc.hero.lede), `${file}: hero.lede starts with a typed count`);
  assert.equal(pc.notIncluded, undefined, `${file}: notIncluded belongs in index hubSharedCopy`);
  if (origin === "Bali") {
    assert.ok(pc.routeOverview?.body?.includes(token), `${file}: routeOverview.body must use ${token}`);
    assert.ok(pc.endPointNote?.includes(token), `${file}: endPointNote must use ${token}`);
    assert.ok(!/\bAll \d+ Bali packages/.test(pc.routeOverview.body), `${file}: routeOverview.body types the count`);
  }
}

console.log("tour-hub-display-price.test.mjs: all assertions passed");

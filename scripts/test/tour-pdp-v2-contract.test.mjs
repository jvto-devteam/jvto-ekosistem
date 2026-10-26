import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { offerAvailability } from "../lib/build-tourist-trip.mjs";
import {
  CLOSURES,
  DK,
  FITNESS_ORDER,
  PLATFORMS,
  REVIEWS,
  ROUTE_NAMES,
  TP,
  deriveAll,
  loadModules,
  resolveTourRatings,
} from "../lib/tour-pdp-fields.mjs";

// Tour PDP v2 data (plan fase 3A, 2026-10-26). Ports the owner pack's validate.mjs checks onto the real
// contracts and holds the derived v2 blocks to their derivation:
// - 17 products, unique slug / SKU (packageId) / URL; prices are positive integers; tiers resolve 1-20 pax;
// - every destination a contract visits or names has a destination module;
// - no sensitive field name in the product, destination or closure data;
// - destinationModules, gearItems, difficulty, ratings, availability, publicationBlockers equal what
//   scripts/derive-tour-pdp-fields.mjs derives (run it with --write after editing a module or a day);
// - availability is the ops closure calendar + lead time (status calendar, never schema.org availability);
// - pdpLayout v2 on all 17, switched off until the web deploy; beforeYouGo (non-Ijen) is module data;
// - the aggregateRating {0,0} placeholder is gone, and the route rating the PDP v2 shows resolves to the
//   same numbers as the TouristTrip node in JSON-LD.
// The "no static InStock in any tour output" check lives in tour-no-static-instock.test.mjs (red until the
// JSON-LD/feed projection lane removes Offer.availability; append it to test:schema when green).

const root = process.env.TOUR_PDP_ROOT ? path.resolve(process.env.TOUR_PDP_ROOT) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const PILOT = "tours/from-surabaya/tumpak-sewu-bromo-ijen-4d3n";

const contracts = readdirSync(path.join(root, TP))
  .filter((n) => n.endsWith(".product-contract.json"))
  .sort()
  .map((file) => ({ file, c: read(`${TP}/${file}`) }));
const modules = loadModules(root);

// ---- 1. catalog identity ----
{
  assert.equal(contracts.length, 17, `17 tour contracts, found ${contracts.length}`);
  const uniq = (xs) => new Set(xs).size;
  assert.equal(uniq(contracts.map(({ c }) => c.slug)), 17, "unique slugs");
  assert.equal(uniq(contracts.map(({ c }) => c.packageId)), 17, "unique SKUs (packageId)");
  assert.equal(uniq(contracts.map(({ c }) => `https://javavolcano-touroperator.com/${c.slug}`)), 17, "unique published URLs");
  for (const { file, c } of contracts) assert.equal(file, `${c.slug.replaceAll("/", "__")}.product-contract.json`, `${file}: file name follows the slug`);
}

// ---- 2. prices: positive integer IDR, tiers resolve for 1..20 travellers ----
const tierFor = (tiers, n) => tiers.filter((t) => t.paxMin <= n && (t.paxMax === 0 || t.paxMax >= n));
for (const { file, c } of contracts) {
  assert.equal(c.offers?.currency, "IDR", `${file}: offers in IDR`);
  const tiers = c.offers?.tiers ?? [];
  assert.ok(tiers.length > 0, `${file}: has price tiers`);
  for (const t of tiers) assert.ok(Number.isInteger(t.pricePerPerson) && t.pricePerPerson > 0, `${file}: tier ${t.sku} price ${t.pricePerPerson}`);
  for (const v of [c.offers.aggregateOffer?.lowPrice, c.offers.aggregateOffer?.highPrice, c.pricing?.low_price, c.pricing?.high_price]) {
    assert.ok(Number.isInteger(v) && v > 0, `${file}: aggregate price ${v}`);
  }
  // 1..20 travellers resolve to exactly one tier; below the product's minPaxOperational (5 products start at
  // 2) none does, and the booking form refuses that count, so it is not a gap.
  const min = c.channelMetadata?.minPaxOperational ?? 1;
  assert.ok(Number.isInteger(min) && min >= 1 && min <= 2, `${file}: minPaxOperational ${min}`);
  for (let n = 1; n <= 20; n++) {
    const want = n < min ? 0 : 1;
    assert.equal(tierFor(tiers, n).length, want, `${file}: ${n} traveller(s) resolve to ${tierFor(tiers, n).length} tiers (want ${want})`);
  }
}
{
  const pilot = contracts.find(({ c }) => c.slug === PILOT).c;
  assert.equal(tierFor(pilot.offers.tiers, 2)[0].pricePerPerson, 4550000, "pilot 2-pax price matches the owner pack catalog (4,550,000)");
}

// ---- 3. destination modules ----
{
  const ids = Object.keys(ROUTE_NAMES).map((n) => ROUTE_NAMES[n]);
  for (const id of ids) {
    const m = modules[id];
    assert.ok(m, `module ${id} is stored (destination content or destinations-master pdpModule)`);
    assert.equal(m.id, id);
    assert.ok(FITNESS_ORDER.includes(m.fitness), `${id}: fitness ${m.fitness}`);
    assert.ok(Array.isArray(m.requiredGear) && Array.isArray(m.operationalFlags), `${id}: requiredGear/operationalFlags arrays`);
    assert.ok(/destination-modules\.json/.test(m.source ?? ""), `${id}: names the owner pack as source`);
    if ("minimumAge" in m) assert.deepEqual(m.publicationBlockers, ["CONFLICT-MINIMUM-AGE"], `${id}: minimumAge is blocked until operations signs off`);
  }
  for (const { file, c } of contracts) {
    assert.ok(c.destinationModules.length > 0, `${file}: visits at least one destination`);
    for (const id of c.destinationModules) assert.ok(modules[id], `${file}: ${id} has no module`);
    for (const name of c.route ?? []) {
      const id = ROUTE_NAMES[name];
      assert.ok(id && modules[id], `${file}: route "${name}" has no module`);
      assert.ok(c.destinationModules.includes(id), `${file}: route names ${name} but no itinerary day visits it`);
    }
  }
}

// ---- 4. derived blocks equal their derivation ----
for (const { file, c } of contracts) {
  const d = deriveAll(c, modules);
  for (const key of Object.keys(d)) assert.deepEqual(c[key], d[key], `${file}: ${key} drifted from its derivation (node scripts/derive-tour-pdp-fields.mjs --write)`);
  for (const g of c.gearItems) {
    assert.ok(["required", "recommended", "provided"].includes(g.kind), `${file}: gear kind ${g.kind}`);
    for (const n of g.dayNumbers) assert.ok(c.itineraryDays.some((day) => day.day === n), `${file}: gear "${g.item}" on missing day ${n}`);
  }
  assert.equal(c.difficulty.days.length, c.itineraryDays.length, `${file}: one effort entry per day`);
}

// ---- 5. availability, layout flag, blockers ----
for (const { file, c } of contracts) {
  // availability: ops closure calendar + contract lead time. "calendar" = a date outside every closure range
  // and >= leadTimeHours ahead is bookable now (instantConfirmationEligible applies to such a date only); a
  // closed date is not; no date is no stock statement. Never an adapter status, so no schema availability.
  assert.equal(c.availability.source, "ops_closure_calendar", `${file}: availability source is the closure calendar`);
  assert.equal(c.availability.status, "calendar", `${file}: availability status is calendar`);
  assert.equal(c.availability.instantConfirmationEligible, true, `${file}: instant only through calendar semantics`);
  assert.equal(c.availability.leadTimeHours, c.pickup_coverage?.min_lead_time_hours ?? 24, `${file}: lead time from the contract`);
  assert.equal(c.availability.closuresRef, CLOSURES, `${file}: closures ref`);
  assert.equal(c.availability.availabilityResponseSla, null, `${file}: SLA is blocked until operations sets it`);
  assert.equal(offerAvailability(c.availability), null, `${file}: calendar status never maps to schema.org availability`);
  assert.equal(c.pdpLayout, "v2", `${file}: pdpLayout v2`);
  assert.equal(c.pdpLayoutEnabled, true, `${file}: v2 is the template for every tour (web a56feb37 live)`);
  if (c.destinationModules.includes("dest:ijen")) assert.equal(c.beforeYouGo, null, `${file}: Ijen tours carry no beforeYouGo`);
  else {
    assert.ok(c.beforeYouGo && c.beforeYouGo.destinations.length > 0, `${file}: non-Ijen tour has beforeYouGo sources`);
    for (const d of c.beforeYouGo.destinations) assert.deepEqual(d.requiredGear, modules[d.destination].requiredGear, `${file}: beforeYouGo gear is module data`);
  }
  for (const b of c.publicationBlockers) assert.ok(b.id && b.owner && b.field, `${file}: blocker needs id, owner, field`);
  const ijen = c.destinationModules.includes("dest:ijen");
  assert.equal(c.publicationBlockers.some((b) => b.id === "CONFLICT-MINIMUM-AGE"), ijen, `${file}: Ijen age blocker on Ijen tours only`);
  const serialized = JSON.stringify((({ source_trace, ...rest }) => rest)(c));
  assert.equal(c.publicationBlockers.some((b) => b.id === "CONFLICT-ALL-INCLUSIVE"), /all[- ]inclusive/i.test(serialized), `${file}: all-inclusive wording is blocked wherever it appears`);
  assert.ok(!/minimumAge|minimum_age/.test(JSON.stringify(c.travelerRequirements ?? [])), `${file}: no minimum age published before sign-off`);
}
assert.equal(contracts.filter(({ c }) => c.destinationModules.includes("dest:ijen")).length, 13, "13 Ijen tours");

// ---- 6. ratings: sources only in the contract, resolved numbers match JSON-LD ----
{
  const reviews = read(REVIEWS);
  const platforms = read(PLATFORMS);
  for (const { file, c } of contracts) {
    assert.ok(!("aggregateRating" in c), `${file}: aggregateRating placeholder is removed (route rating comes from reviews.json)`);
    assert.ok(!/"(ratingValue|reviewCount|rating)"\s*:\s*\d/.test(JSON.stringify(c.ratings)), `${file}: no typed rating number in the contract`);
    const r = resolveTourRatings(c, reviews, platforms);
    assert.ok(r.operator && r.operator.platform === "Google Maps" && r.operator.checkedAt, `${file}: operator rating resolves with checkedAt`);
    for (const ch of r.channel) assert.ok(ch.checkedAt, `${file}: channel ${ch.platform} carries checkedAt`);
    const schemaFile = `5-experience-engine/json-ld/pages/${c.slug.replaceAll("/", "__")}.schema-output.json`;
    if (!existsSync(path.join(root, schemaFile))) continue;
    const node = (read(schemaFile).json_ld?.["@graph"] ?? []).find((n) => n["@id"] === `https://javavolcano-touroperator.com/${c.slug}#tour`);
    const ld = node?.aggregateRating ?? null;
    if (!ld) assert.equal(r.route, null, `${file}: route rating resolves but JSON-LD has none`);
    else assert.deepEqual([r.route?.ratingValue, r.route?.reviewCount], [ld.ratingValue, ld.reviewCount], `${file}: route rating differs from the JSON-LD TouristTrip`);
  }
}

// ---- 7. departure closures ----
{
  const doc = read(CLOSURES);
  assert.equal(doc.scope, "all-products");
  const day = /^\d{4}-\d{2}-\d{2}$/;
  let prev = "";
  for (const r of doc.ranges) {
    assert.ok(day.test(r.start) && day.test(r.end) && r.start <= r.end, `closure ${r.start}..${r.end}`);
    assert.ok(r.start >= prev, "closures sorted by start");
    prev = r.start;
    assert.ok("reason" in r, "closure carries a reason slot (null until operations states one)");
  }
  // Shape and order only, no exact count: operations adds closures here (11 ranges moved from jvto-web
  // BLOCKED_RANGES on 2026-10-26), and a count lock would fail test:schema in the deploy on the first one.
  assert.ok(doc.ranges.length >= 1, "at least one closure range");
  assert.equal(new Set(doc.ranges.map((r) => `${r.start}|${r.end}`)).size, doc.ranges.length, "no duplicate closure range");
}

// ---- 8. no sensitive field names ----
{
  const files = [
    ...contracts.map(({ file }) => `${TP}/${file}`),
    ...readdirSync(path.join(root, DK)).filter((n) => n.endsWith(".json")).map((n) => `${DK}/${n}`),
    CLOSURES,
  ];
  for (const f of files) assert.ok(!/passportNumber|cardNumber|medicalDiagnosis|api[_-]?key/i.test(readFileSync(path.join(root, f), "utf8")), `${f}: sensitive field name`);
}

console.log("tour-pdp-v2-contract.test.mjs: all assertions passed");

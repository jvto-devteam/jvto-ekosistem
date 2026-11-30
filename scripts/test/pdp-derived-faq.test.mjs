import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { TP, deriveContractFaqs, loadFaqContext, mergeContractFaqs } from "../lib/tour-pdp-fields.mjs";

// Wave 3 (R BP-35): every PDP gets >= 5 FAQs derived from its own contract (deriveContractFaqs), composed from
// contract values + ekosistem rules + the tour-detail-copy.json derivedFaq templates. Nothing is typed per
// product, no two products share an answer set, and the locked rules hold (no entry-ticket price, no hotel
// status, no closure remedy, mandatory Ijen screening, no first-hand crew prose).

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ctx = loadFaqContext(root);
const contracts = readdirSync(path.join(root, TP))
  .filter((n) => n.endsWith(".product-contract.json"))
  .sort()
  .map((file) => ({ file, c: JSON.parse(readFileSync(path.join(root, TP, file), "utf8")) }));

const derived = contracts.map(({ file, c }) => ({ file, c, faqs: deriveContractFaqs(c, ctx) }));

// ---- 1. Coverage: 17 contracts, >= 5 each, well formed ----
{
  assert.equal(contracts.length, 17, "17 product contracts");
  for (const { file, faqs } of derived) {
    assert.ok(faqs.length >= 5, `${file}: ${faqs.length} derived FAQs, need >= 5`);
    assert.equal(new Set(faqs.map((f) => f.id)).size, faqs.length, `${file}: duplicate FAQ id`);
    for (const f of faqs) {
      assert.ok(f.question.trim().endsWith("?"), `${file}: ${f.id} question is not a question`);
      assert.ok(f.answer.trim().length > 40, `${file}: ${f.id} answer too short`);
      assert.doesNotMatch(`${f.question} ${f.answer}`, /\{[A-Za-z]+\}|undefined|null|NaN/, `${file}: ${f.id} has an unfilled token`);
      assert.ok(f.source, `${file}: ${f.id} names its source`);
      assert.doesNotMatch(f.answer, /\s[.;,]|\s{2}/, `${file}: ${f.id} has a stray space before punctuation or a double space`);
    }
  }
  console.log(`per-PDP derived FAQ counts: ${derived.map(({ c, faqs }) => `${c.slug.split("/").pop()}=${faqs.length}`).join(" ")}`);
}

// ---- 2. Product-specific: no two products share an answer set, and no question has two homes ----
{
  const sets = new Map();
  for (const { file, faqs } of derived) {
    const key = JSON.stringify(faqs.map((f) => f.answer));
    assert.ok(!sets.has(key), `${file} has the same answer set as ${sets.get(key)}`);
    sets.set(key, file);
  }
  const questions = new Map();
  for (const { file, faqs } of derived) {
    for (const f of faqs) {
      const k = f.question.toLowerCase();
      assert.ok(!questions.has(k), `${file}: question "${f.question}" also on ${questions.get(k)}`);
      questions.set(k, file);
    }
  }
  // Pickup, route and stop answers differ between every pair of tours that differ in those fields.
  for (const id of ["route", "stop-requirements"]) {
    const answers = derived.map(({ faqs }) => faqs.find((f) => f.id === id)?.answer).filter(Boolean);
    assert.ok(new Set(answers).size >= 10, `${id}: only ${new Set(answers).size} distinct answers across 17 tours`);
  }
}

// ---- 3. Locked rules ----
{
  const spine = JSON.parse(readFileSync(path.join(root, "1-knowledge-and-evidence-core/tours/faq-spine/tour-spine-faq.source.json"), "utf8"));
  const spineQ = new Set(spine.items.map((i) => i.question.toLowerCase()));
  for (const { file, c, faqs } of derived) {
    const two = c.offers.tiers.find((x) => x.paxMin === 2 && x.paxMax === 2);
    const allowedMoney = new Set(two ? [two.pricePerPerson, two.pricePerPerson * 2, Math.ceil(two.pricePerPerson * 2 * 0.2)] : []);
    for (const f of faqs) {
      const text = `${f.question} ${f.answer}`;
      assert.ok(!spineQ.has(f.question.toLowerCase()), `${file}: ${f.id} repeats a spine question`);
      // Entry-ticket prices: no Rp at all; IDR only in the deposit worked example, and only package amounts.
      assert.doesNotMatch(text, /\bRp\.?\s?\d/i, `${file}: ${f.id} states an Rp amount`);
      const idr = [...text.matchAll(/IDR\s?([\d,.]+)/g)].map((m) => Number(m[1].replace(/[,.]/g, "")));
      if (f.id !== "deposit") assert.deepEqual(idr, [], `${file}: ${f.id} states an IDR amount`);
      for (const n of idr) assert.ok(allowedMoney.has(n), `${file}: deposit states IDR ${n}, not a 2-guest package amount`);
      assert.doesNotMatch(text, /ticket|entrance fee|permit fee/i, `${file}: ${f.id} talks about ticket prices`);
      // Hotel status: only the hotel FAQ states it (owner 2026-11-30, hotels-named-instantly-confirmed).
      if (f.id !== "hotel") assert.doesNotMatch(text, /(hotel|accommodation|homestay)[^.]*\b(confirmed|example|to be confirmed|tbc)\b|\b(confirmed|example)\b[^.]*(hotel|accommodation|homestay)/i, `${file}: ${f.id} states a hotel status`);
      // Ijen screening is mandatory; no conditional framing; no surat sehat validity window.
      assert.doesNotMatch(text, /when required|where applicable|if thresholds|if required/i, `${file}: ${f.id} conditional screening framing`);
      assert.doesNotMatch(text, /valid for|validity/i, `${file}: ${f.id} states a validity window`);
      // Unsourced Ijen facts and first-hand prose.
      assert.doesNotMatch(text, /hutan mati|sulphur miners?\b.*\d|\d+\s+(sulphur|sulfur) miners/i, `${file}: ${f.id} unsourced Ijen fact`);
      assert.doesNotMatch(text, /our guides saw|we noticed|on our last trip|we saw/i, `${file}: ${f.id} first-hand prose`);
      assert.doesNotMatch(text, /travel credit|incorporat|\brating\b/i, `${file}: ${f.id} retired term, incorporation year or rating`);
    }
    // Hotel FAQ: on every tour with hotel nights, all confirmed; it names each night's hotel in order.
    const hotel = faqs.find((f) => f.id === "hotel");
    const nights = c.accommodationPlan ?? [];
    assert.equal(Boolean(hotel), nights.length > 0 && nights.every((a) => a.status === "confirmed"), `${file}: hotel FAQ iff every night is confirmed`);
    if (hotel) {
      let at = -1;
      for (const a of nights) { const i = hotel.answer.indexOf(`Night ${a.night}: ${a.name} (${a.area})`); assert.ok(i > at, `${file}: hotel FAQ night ${a.night} in order`); at = i; }
      for (const r of ctx.roomingRules) assert.ok(hotel.answer.includes(r.replace(/\.$/, "")), `${file}: hotel FAQ carries rooming rule "${r}"`);
    }
    // The closure answer carries no payment remedy (one home: the policy).
    const closure = faqs.find((f) => f.id === "closure-plan-b");
    if (closure) assert.doesNotMatch(closure.answer, /credit|refund|cash/i, `${file}: closure FAQ states a remedy`);
    // Ijen tours: the screening, for every guest, and the minimum age 10 from the module.
    const stops = faqs.find((f) => f.id === "stop-requirements")?.answer ?? "";
    if (c.health_requirements?.includes_ijen) {
      assert.match(stops, /Every guest must pass the Ijen health screening/, `${file}: Ijen screening is mandatory for every guest`);
      assert.match(stops, /minimum age 10\b/, `${file}: Ijen minimum age 10`);
    } else {
      assert.doesNotMatch(stops, /Ijen/, `${file}: Ijen requirement on a tour without Ijen`);
    }
  }
}

// ---- 3b. One page, one story: days agree across FAQs; no spine sentence; no staff steps; no vehicle ladder ----
{
  const spine = JSON.parse(readFileSync(path.join(root, "1-knowledge-and-evidence-core/tours/faq-spine/tour-spine-faq.source.json"), "utf8"));
  const spineText = spine.items.map((i) => String(i.answer_template ?? i.answer ?? "")).join(" ");
  for (const { file, faqs } of derived) {
    const route = faqs.find((f) => f.id === "route")?.answer ?? "";
    const routeDay = (n) => route.match(new RegExp(`Day ${n}: ([^.]*)\\.`))?.[1] ?? "";
    // Every "<stop> (Day N)" of the stop FAQ, and the jeep day of the vehicle FAQ, is that stop on route Day N.
    const stops = faqs.find((f) => f.id === "stop-requirements")?.answer ?? "";
    for (const m of stops.matchAll(/([A-Z][A-Za-z ]+?) \(Day ([\d and,]+)\)/g)) {
      for (const n of m[2].match(/\d+/g)) assert.ok(routeDay(n).includes(m[1]), `${file}: stop FAQ puts ${m[1]} on Day ${n}, route FAQ Day ${n} is "${routeDay(n)}"`);
    }
    const jeep = (faqs.find((f) => f.id === "vehicle-luggage")?.answer ?? "").match(/On Day ([\d and,]+) at ([A-Za-z ]+):/);
    if (jeep) for (const n of jeep[1].match(/\d+/g)) assert.ok(routeDay(n).includes(jeep[2]), `${file}: jeep on Day ${n} at ${jeep[2]}, route says "${routeDay(n)}"`);
    for (const f of faqs) {
      for (const sentence of f.answer.split(/(?<=\.)\s+/).filter((x) => x.length >= 45)) {
        assert.ok(!spineText.includes(sentence), `${file}: ${f.id} repeats a spine sentence: ${sentence}`);
      }
    }
    const deposit = faqs.find((f) => f.id === "deposit")?.answer ?? "";
    assert.doesNotMatch(deposit, /20%|14 days|100%|Standard deposit/, `${file}: deposit restates the spine tour-booking-deposit rule`);
    const closure = faqs.find((f) => f.id === "closure-plan-b")?.answer ?? "";
    if (closure) {
      assert.match(closure, /^If a stop is closed or restricted, JVTO contacts you/, `${file}: closure answer is outcome-first`);
      assert.doesNotMatch(closure, /Contact guest in advance|plan B is:|restriction\/crowding/, `${file}: closure copies internal staff steps or labels`);
    }
    const vehicle = faqs.find((f) => f.id === "vehicle-luggage")?.answer ?? "";
    assert.doesNotMatch(vehicle, /19 guests and above|12-18 guests|The vehicle is set by group size/, `${file}: vehicle FAQ repeats the full ladder`);
    const solo = faqs.find((f) => f.id === "group-size")?.answer ?? "";
    assert.match(solo, /^(Yes|No)\. /, `${file}: solo answer is answer-first`);
  }
  // Report (not a gate): per-FAQ answers shared by more than 3 products.
  const byAnswer = new Map();
  for (const { c, faqs } of derived) for (const f of faqs) byAnswer.set(f.answer, [...(byAnswer.get(f.answer) ?? []), c.slug.split("/").pop()]);
  const shared = [...byAnswer.values()].filter((v) => v.length > 3);
  if (shared.length) console.log(`report: ${shared.length} derived answer(s) shared by more than 3 products (largest ${Math.max(...shared.map((v) => v.length))})`);
}

// ---- 4. Every number in an answer exists in the contract or a rule file (or is the deposit arithmetic) ----
{
  const ruleText = JSON.stringify([ctx.modules, ctx.vehiclePlans, ctx.vehicleRules, ctx.bromoJeepRule, ctx.roomingRules, ctx.closureRules, ctx.depositRules]);
  for (const { file, c, faqs } of derived) {
    const haystack = (JSON.stringify(c) + ruleText).replace(/,(?=\d{3})/g, "");
    const two = c.offers.tiers.find((x) => x.paxMin === 2 && x.paxMax === 2);
    const computed = new Set(two ? [String(two.pricePerPerson * 2), String(Math.ceil(two.pricePerPerson * 2 * 0.2))] : []);
    for (const f of faqs) {
      for (const m of f.answer.replace(/,(?=\d{3})/g, "").matchAll(/\d+(?::\d+)?/g)) {
        const n = m[0];
        assert.ok(haystack.includes(n) || computed.has(n), `${file}: ${f.id} number ${n} has no source`);
      }
    }
  }
}

// ---- 5. Deterministic and pure ----
{
  const again = loadFaqContext(root);
  for (const { file, c, faqs } of derived) {
    const before = JSON.stringify(c);
    assert.deepEqual(deriveContractFaqs(c, again), faqs, `${file}: not deterministic`);
    assert.equal(JSON.stringify(c), before, `${file}: deriveContractFaqs mutated the contract`);
  }
}

// ---- 6. Fixtures: a missing input drops that FAQ (G3), never a half sentence; templates are required ----
{
  const real = contracts.find(({ c }) => c.slug === "tours/from-surabaya/bromo-1d1n").c;
  const noPickup = { ...real, pickup_coverage: { ...real.pickup_coverage, supported_pickup_cities: [] } };
  assert.ok(!deriveContractFaqs(noPickup, ctx).some((f) => f.id === "pickup"), "no pickup city -> no pickup FAQ");
  const noTwo = { ...real, offers: { ...real.offers, tiers: real.offers.tiers.filter((x) => x.paxMin !== 2) } };
  assert.ok(!deriveContractFaqs(noTwo, ctx).some((f) => f.id === "deposit"), "no 2-guest tier -> no deposit worked example");
  const solo = deriveContractFaqs(real, ctx).find((f) => f.id === "group-size").answer;
  assert.match(solo, /^No\. This tour runs for at least 2 guests and has no 1-guest price tier/, "bromo-1d1n has no 1-guest tier (paxMin 2), answered first");
  const deposit = deriveContractFaqs(real, ctx).find((f) => f.id === "deposit").answer;
  assert.match(deposit, /For 2 guests at IDR 1,550,000 per person \(IDR 3,100,000 in all\), the deposit is IDR 620,000 when you book well ahead; a booking close to Day 1 can require a larger payment/);
  assert.throws(() => deriveContractFaqs(real, { ...ctx, templates: undefined }), /templates/);
  // A nested value missing from a record throws on purpose (the derive run stops; nothing half-filled is written).
  const noTime = { ...real, itineraryDays: [{ ...real.itineraryDays[0], activities: real.itineraryDays[0].activities.map((a, i) => (i === 0 ? { ...a, timeWindow: undefined } : a)) }] };
  assert.throws(() => deriveContractFaqs(noTime, ctx), /no value for \{pickupTime\}/);
  // A non-Ijen module with no age and no gear leaves no stray space ("effort easy." not "effort easy .").
  const malang = contracts.find(({ c }) => c.slug.endsWith("ijen-bromo-madakaripura-malang-5d4n")).c;
  assert.match(deriveContractFaqs(malang, ctx).find((f) => f.id === "stop-requirements").answer, /Malang \(Day 4\): effort easy\.$/);
}

// ---- 7. Merge into contract.faqs: hand items first and verbatim, derived marked, idempotent, topic skip ----
{
  for (const { file, c } of contracts) {
    const merged = mergeContractFaqs(c, ctx);
    const hand = (c.faqs ?? []).filter((f) => f.derived !== true);
    assert.deepEqual(merged.slice(0, hand.length), hand, `${file}: hand-written FAQs first, verbatim`);
    for (const f of merged.slice(hand.length)) {
      assert.equal(f.derived, true, `${file}: derived item marked`);
      assert.deepEqual(Object.keys(f), ["id", "derived", "question", "answer"], `${file}: derived item shape`);
      assert.match(f.id, /^derived-/, `${file}: derived id prefix`);
    }
    assert.deepEqual(mergeContractFaqs({ ...c, faqs: merged }, ctx), merged, `${file}: merge is idempotent`);
  }
  const real = contracts.find(({ c }) => c.slug === "tours/from-surabaya/bromo-1d1n").c;
  const handPickup = { question: "Where is the pick-up point?", answer: "Hand-written." };
  const merged = mergeContractFaqs({ ...real, faqs: [handPickup] }, ctx);
  assert.deepEqual(merged[0], handPickup, "hand item kept");
  assert.ok(!merged.some((f) => f.id === "derived-pickup"), "a hand-written pickup question skips the derived pickup FAQ");
}

console.log("pdp-derived-faq.test.mjs: all assertions passed");

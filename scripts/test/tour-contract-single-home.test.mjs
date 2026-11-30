import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Tour family, one fact one home (plan fase 2, decisions 1-5 and 8, 2026-10-25).
// - Every FAQ question has exactly one home: the tour spine, ONE destination page, ONE travel-guide page, or the
//   PDP contracts (only for questions that only a package can answer). Destination trivia lives on its destination.
// - The Ijen health screening inclusion carries the hotel sentence of ijen-crater-tour-requirements.json and sits
//   in the first 6 inclusions (the navy band prints only those).
// - Gear follows the destinations a tour visits; no item outside the original vocabulary.
// - The SEO title is derived from the product name: no contract types a different one.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const TP = "2-product-and-commercial-core/tour-products";
const DK = "1-knowledge-and-evidence-core/destination-knowledge";
const TG = "1-knowledge-and-evidence-core/travel-guide";
const SPINE = "1-knowledge-and-evidence-core/tours/faq-spine/tour-spine-faq.source.json";
const REQ = "1-knowledge-and-evidence-core/credentials-and-public-evidence/ijen-crater-tour-requirements.json";

const contracts = readdirSync(path.join(root, TP))
  .filter((n) => n.endsWith(".product-contract.json"))
  .sort()
  .map((file) => ({ file, c: read(`${TP}/${file}`) }));
assert.equal(contracts.length, 17, "17 tour contracts");
const destinations = readdirSync(path.join(root, DK))
  .filter((n) => n.endsWith(".content.json"))
  .sort()
  .map((file) => ({ file, d: read(`${DK}/${file}`) }));

const norm = (q) => String(q).toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").trim();
const visits = (c) => {
  const t = [c.slug, ...(c.route ?? []), ...(c.keyExperiences ?? []).map((k) => k.name)].join(" ").toLowerCase();
  return {
    ijen: /ijen/.test(t),
    papuma: /papuma/.test(t),
    water: /papuma|tumpak[- ]sewu|madakaripura/.test(t),
  };
};

// ---- 1. One FAQ question, one home ----
{
  const homes = new Map();
  const add = (q, home) => {
    const k = norm(q);
    if (!homes.has(k)) homes.set(k, new Set());
    homes.get(k).add(home);
  };
  for (const i of read(SPINE).items) add(i.question, "spine");
  for (const { file, d } of destinations) for (const f of d.faqs ?? []) add(f.question, `destination:${file}`);
  const collectQa = (node, out) => {
    if (Array.isArray(node)) node.forEach((n) => collectQa(n, out));
    else if (node && typeof node === "object") {
      if (typeof node.question === "string" && typeof node.answer === "string") out.push(node.question);
      for (const v of Object.values(node)) collectQa(v, out);
    }
    return out;
  };
  for (const n of readdirSync(path.join(root, TG)).filter((x) => x.endsWith(".source.json"))) {
    for (const q of new Set(collectQa(read(`${TG}/${n}`), []))) add(q, `travel-guide:${n}`);
  }
  const pdpAnswers = new Map();
  for (const { file, c } of contracts) {
    for (const f of c.faqs ?? []) {
      // Derived FAQs (Wave 3, tour-pdp-fields deriveContractFaqs) are package-specific by construction: each names
      // the tour and is rebuilt by derive-tour-pdp-fields.mjs. They keep the one-question-one-home check.
      if (f.derived === true) { add(f.question, "pdp-derived"); continue; }
      add(f.question, "pdp");
      const k = norm(f.question);
      if (pdpAnswers.has(k)) assert.equal(f.answer, pdpAnswers.get(k), `${file}: "${f.question}" has a second answer variant`);
      else pdpAnswers.set(k, f.answer);
    }
  }
  const multi = [...homes].filter(([, h]) => h.size > 1).map(([q, h]) => `${q} -> ${[...h].join(", ")}`);
  assert.deepEqual(multi, [], `FAQ questions with more than one home:\n${multi.slice(0, 10).join("\n")}`);

  // A contract keeps only what a single package can answer (state/tour-faq-homes.json home "d" in jvto-web).
  const PDP_ONLY = new Set(
    [
      "How long does it take to reach Papuma from Surabaya or Bali?",
      "Where do guests stay on the Papuma leg?",
      "Is Papuma Beach suitable for families with children?",
    ].map(norm),
  );
  const strays = [...pdpAnswers.keys()].filter((q) => !PDP_ONLY.has(q));
  assert.deepEqual(strays, [], `contract FAQs that belong on a destination, travel-guide or spine page:\n${strays.slice(0, 10).join("\n")}`);
  for (const { file, c } of contracts) {
    for (const f of (c.faqs ?? []).filter((x) => x.derived !== true)) assert.ok(visits(c).papuma, `${file}: Papuma-leg FAQ on a tour without Papuma`);
  }

  // The 74 destination FAQs moved from the contracts are present; nothing was lost on the way.
  const destFaqCount = destinations.reduce((n, { d }) => n + (d.faqs ?? []).length, 0);
  assert.ok(destFaqCount >= 74, `destination FAQs: ${destFaqCount} (expected the 74 moved from tour contracts)`);
  for (const { file, d } of destinations) {
    for (const f of d.faqs ?? []) {
      assert.ok(f.question?.trim() && f.answer?.trim(), `${file}: empty FAQ question/answer`);
      assert.deepEqual(Object.keys(f).sort(), ["answer", "question"], `${file}: faq item shape is {question, answer}`);
    }
  }
}

// ---- 2. Health screening inclusion: the hotel sentence, in the first 6 ----
{
  const note = read(REQ).pageContent.requirementsTable.find((r) => /health certificate/i.test(r.valueStrong)).note;
  const hotel = note.split(/(?<=\.)\s+/).find((s) => /hotel/i.test(s));
  assert.ok(hotel, "requirements table states where the screening is done");
  let ijenTours = 0;
  for (const { file, c } of contracts) {
    const idx = c.inclusions.findIndex((x) => /^Health Screening:/i.test(x));
    if (visits(c).ijen) {
      ijenTours++;
      assert.ok(idx >= 0 && idx < 6, `${file}: health screening inclusion at ${idx}, must be in the first 6`);
      assert.ok(c.inclusions[idx].includes(hotel), `${file}: health screening inclusion lacks "${hotel}"`);
    } else {
      assert.equal(idx, -1, `${file}: health screening inclusion on a tour without Ijen`);
    }
    for (const x of c.inclusions) assert.ok(!/\bAs mention\b/.test(x), `${file}: typo "As mention" in "${x}"`);
  }
  assert.equal(ijenTours, 13, "13 Ijen tours");
}

// ---- 3. Gear follows the visited destinations; no new words ----
{
  const ORIGINAL_RECOMMENDED = [
    "Warm layers (5–15°C)",
    "Sturdy hiking shoes & water shoes",
    "Waterproof bag",
    "Rain jacket",
    "Beachwear",
    "Sunscreen",
    "Personal medications",
  ];
  const ORIGINAL_PROVIDED = ["Gas masks (Ijen)", "Headlamps", "Trekking poles", "Helmet"];
  for (const { file, c } of contracts) {
    const v = visits(c);
    const rec = c.gear?.recommended ?? [];
    const prov = c.gear?.provided ?? [];
    for (const g of rec) assert.ok(ORIGINAL_RECOMMENDED.some((o) => o.startsWith(g)), `${file}: gear "${g}" is not an existing item`);
    for (const g of prov) assert.ok(ORIGINAL_PROVIDED.includes(g), `${file}: provided gear "${g}" is not an existing item`);
    assert.equal(rec.includes("Beachwear"), v.papuma, `${file}: Beachwear only on tours that visit Papuma`);
    assert.equal(rec.some((g) => /water shoes/.test(g)), v.water, `${file}: water shoes only on beach/waterfall tours`);
    assert.equal(prov.includes("Gas masks (Ijen)"), v.ijen, `${file}: gas masks only on Ijen tours`);
  }
}

// ---- 4. SEO title derived from the product name ----
for (const { file, c } of contracts) {
  assert.ok(c.seoTitle === undefined || c.seoTitle === c.name, `${file}: typed seoTitle "${c.seoTitle}" differs from name "${c.name}"`);
}

// ---- 5. Spine: no inclusion list, short policy answers that link to the policy ----
{
  const items = Object.fromEntries(read(SPINE).items.map((i) => [i.id, i]));
  const inc = items["tour-all-inclusive-price"];
  assert.ok(!/Every JVTO booking covers|additionally include/.test(inc.answer_template), "all-inclusive answer must not list the inclusions");
  assert.equal(inc.ui_link, "#whats-covered", "all-inclusive answer links to the inclusions section of the page");
  // applies_when "always": 4 of 17 tours have no Ijen, so the answer must not open with an Ijen-only line.
  assert.ok(!/^Ijen/.test(inc.answer_template), "all-inclusive answer leads with the line that holds for every tour, not the Ijen one");
  const dep = items["tour-booking-deposit"];
  assert.ok(!/balance|days before Day 1/i.test(dep.answer_template), "deposit answer leaves the balance table to TourBookingTerms + policy");
  assert.equal(dep.ui_link, "/policy/booking-payment-cancellation");
  const can = items["tour-cancellation"];
  assert.ok(!/refunded|transferred once/i.test(can.answer_template), "cancellation answer is the summary, the detail is on the policy page");
  assert.equal(can.ui_link, "/policy/booking-payment-cancellation");
  assert.equal(items["tour-ijen-health-screening"].ui_link, "/travel-guide/ijen-health-screening");
  // The spine is the one health-certificate answer on a PDP; the requirements block does not repeat it.
  const reqFaq = read(REQ).pageContent.faqItems ?? [];
  assert.ok(!reqFaq.some((f) => /health certificate/i.test(f.question)), "requirements FAQ repeats the spine health-screening answer");
}

console.log("tour-contract-single-home.test.mjs: all assertions passed");

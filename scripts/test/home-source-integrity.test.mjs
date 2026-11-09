import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const core1 = "1-knowledge-and-evidence-core";
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));

const home = readJson(`${core1}/home/index.source.json`);
const payload = home.content.payload;
const sections = payload.sections;
const section = (id) => sections.find((s) => s.id === id);
const faqItems = home.faq.payload.items;

// Decision home-layout-owned-by-ekosistem: the order and presence of homepage sections is data here,
// not a list in jvto-web page.tsx. Every id in the layout names a section object that carries its text.
{
  assert.ok(Array.isArray(payload.layout) && payload.layout.length > 0, "payload.layout must be a non-empty array");
  const ids = payload.layout.map((entry) => entry.id);
  assert.equal(new Set(ids).size, ids.length, `layout ids must be unique: ${ids.join(", ")}`);
  for (const entry of payload.layout) {
    assert.equal(typeof entry.active, "boolean", `layout entry ${entry.id}: active must be true or false`);
    assert.ok(section(entry.id), `layout entry ${entry.id} has no matching payload.sections object`);
  }
  const sectionIds = sections.map((s) => s.id);
  for (const id of sectionIds) {
    assert.ok(ids.includes(id), `section ${id} is not in layout: it would never be placed`);
  }
}

// Order set by the owner 2026-10-14 (the live homepage order, with the new sections added): the six things that
// set JVTO apart, where and whether it is safe, the packages, guests, founder, then Ijen medical and the crew,
// FAQ and CTA. The credentials section is off (the hero Verify JVTO button covers it). The crew shows no reviews.
{
  const active = payload.layout.filter((entry) => entry.active).map((entry) => entry.id);
  assert.deepEqual(
    active,
    ["hero", "differentiators", "destinations", "volcano-status", "tours", "reviews", "story-teaser", "ijen-medical", "crew", "faq", "cta"],
    `active layout order changed: ${active.join(", ")}`,
  );
  assert.equal(payload.layout.find((entry) => entry.id === "trust-verification")?.active, false, "trust-verification is off: the hero Verify JVTO button leads to the verify pages");
}

// Volcano status: the numbers come from the daily feed in jvto-web, so the source holds only labels and the
// list of volcanoes. One staleness threshold (48 h, the feed's own note), not a second one in the component.
{
  const status = section("volcano-status");
  assert.ok(status?.eyebrow && status?.heading, "volcano-status: eyebrow and heading are required");
  assert.equal(status.staleAfterHours, 48, "volcano-status.staleAfterHours must be 48");
  assert.deepEqual(status.volcanoes, ["mount-bromo", "ijen-crater"], "volcano-status.volcanoes must list the two feed slugs");
  for (const slug of status.volcanoes) {
    readJson(`${core1}/destination-knowledge/${slug}.content.json`);
  }
  assert.ok(status.operatingLabel && status.suspendedLabel && status.sourceLabel, "volcano-status: labels for operating, suspended and source are required");
  assert.ok(/JVTO/.test(status.description), "volcano-status must say the operating decision is JVTO's, apart from the PVMBG facts");
  assert.ok(!/(Waspada|Siaga|Awas|Normal|Level [IV1-4]+)/.test(JSON.stringify(status)), "volcano-status must not type an alert level: it changes daily");
}

// The hero lede was a byte copy of meta.description: one sentence, one home.
{
  assert.equal(payload.lede, undefined, "payload.lede repeats meta.description; delete it");
}

// Text that jvto-web used to hold in JSX now lives in the source, once.
{
  const hero = section("hero");
  assert.ok(hero, "hero section is missing");
  assert.ok(home.meta.title.includes(hero.h1Emphasis), "hero.h1Emphasis must be a phrase inside meta.title (the H1 is meta.title)");
  for (const id of ["tours", "destinations", "reviews", "faq"]) {
    const s = section(id);
    assert.ok(s?.eyebrow && s?.heading, `section ${id}: eyebrow and heading are required`);
  }
  assert.ok(section("reviews").ctaLabel, "reviews section needs the label of its Google reviews button");
  assert.equal(section("reviews").ctaPlatform, "Google Maps", "the reviews button goes to the Google profile, as on the live page");
  assert.equal(section("reviews").ctaHref, undefined, "the reviews button has no site link: it goes to the Google profile, as live");
  assert.equal(section("reviews").maxItems, 10, "the carousel shows 10 reviews, as on the live page");
  assert.ok(section("tours").ctaLabel && section("tours").ctaHref, "tours section needs its 'all tours' link");
}

// The two hero buttons and the closing CTA buttons are the same two links: one home for them.
{
  const ctas = payload.ctas;
  assert.ok(ctas?.browseTours?.label && ctas.browseTours.href, "payload.ctas.browseTours {label, href} is missing");
  assert.ok(ctas?.verify?.label && ctas.verify.href, "payload.ctas.verify {label, href} is missing");
  assert.equal(section("hero").primaryCta, undefined, "hero must not carry its own button copy");
  assert.equal(section("cta").primaryCta, undefined, "cta must not carry its own button copy");
}

// Tokens in section text must be ones jvto-web resolves (src/lib/publicContent/liveNumbers.ts).
// A typed price is stale the day a cheaper package ships, so the tours blurb carries {PRICE_FROM}.
{
  const known = new Set([
    "GOOGLE_RATING", "GOOGLE_REVIEW_COUNT", "TRUSTPILOT_RATING", "TRUSTPILOT_COUNT", "TRIPADVISOR_RATING",
    "TRIPADVISOR_COUNT", "TOTAL_REVIEW_COUNT", "PACKAGE_COUNT", "PACKAGE_COUNT_BALI", "PACKAGE_COUNT_SURABAYA", "PRICE_FROM",
    // Crew section: derived from people.json and the reviews corpus, never typed.
    "CREW_ROSTER_COUNT", "CREW_NAMED_REVIEW_COUNT", "CREW_REVIEW_COUNT", "CREW_FIRST_REVIEW_YEAR", "CREW_LAST_REVIEW_YEAR",
  ]);
  const text = JSON.stringify(sections);
  for (const [, name] of text.matchAll(/[{]([A-Z][A-Z_]{3,})[}]/g)) {
    assert.ok(known.has(name), `section text uses {${name}}, which jvto-web does not resolve`);
  }
  assert.ok(!/(IDR|USD|Rp)[ ]?[0-9]/.test(JSON.stringify(section("tours"))), "tours blurb must not type a price; use {PRICE_FROM}");
}

// The count in 'See all N credentials' is the length of credentials.json, not a remembered number.
// 2026-10-12: this file said 5 and the jvto-web fallback said 10; credentials.json holds 10.
{
  const credentials = readJson(`${core1}/credentials-and-public-evidence/credentials.json`).credentials;
  const label = section("trust-verification").ctaLabel;
  const match = /([0-9]+) credentials/.exec(label);
  assert.ok(match, `trust-verification ctaLabel has no count: ${label}`);
  assert.equal(Number(match[1]), credentials.length, `ctaLabel says ${match[1]} credentials; credentials.json has ${credentials.length}`);
}

// One claim, one FAQ entry. Each of these pairs was two entries answering the same question.
{
  const answers = faqItems.map((item) => item.answer);
  const privateQuestions = faqItems.filter((item) => /(^|[^a-z])private([^a-z]|$)/i.test(item.question));
  assert.equal(privateQuestions.length, 1, `exactly one FAQ question about private tours, found ${privateQuestions.length}`);
  assert.ok(answers.filter((a) => a.includes("1102230032918")).length <= 1, "the NIB number appears in more than one FAQ answer");
  assert.ok(answers.filter((a) => a.includes("SE.35")).length <= 1, "SE.35 is explained in more than one FAQ answer");
  const questions = faqItems.map((item) => item.question.toLowerCase());
  assert.equal(new Set(questions).size, questions.length, "duplicate FAQ question");
  assert.ok(faqItems.length <= 6, `homepage FAQ has ${faqItems.length} entries; the three near-twin pairs must be merged (6 or fewer)`);
}

// Text budget (trim 2026-10-14). The homepage was 1.968 words; the reviews section (587, kept as live) and the tour
// cards (data from product contracts, kept at 10 cards by owner) are not in this file. What this file controls was
// 899 words in the active non-reviews sections plus FAQ; it must not grow back, and the legitimacy wording
// (licen*/verif*) was 14 mentions and stays at or below 9.
{
  const skipKeys = new Set(["icon", "href", "id", "variant", "anchorId", "photoSlugs", "photoPlacement", "ctaPlatform", "ctaHref", "link", "tier", "claimIds"]);
  const texts = [];
  const walk = (x, key) => {
    if (typeof x === "string") { if (!skipKeys.has(key)) texts.push(x); }
    else if (Array.isArray(x)) x.forEach((y) => walk(y, key));
    else if (x && typeof x === "object") for (const [k, v] of Object.entries(x)) walk(v, k);
  };
  const activeIds = payload.layout.filter((entry) => entry.active && entry.id !== "reviews").map((entry) => entry.id);
  for (const s of sections) if (activeIds.includes(s.id)) walk(s);
  walk(faqItems);
  const all = texts.join(" ");
  const words = all.split(/\s+/).filter(Boolean).length;
  // 2026-10-20: budget 830 -> 850. The 20-word difference is existing section chips, row titles and link labels moved from web code into this source (no new copy).
  // 2026-11-09: back to 850. S-CORE lowered it to 830 by rewording the owner's hero and FAQ text, which
  // removed the locked "Tourist Police-Led" context; the owner's wording was restored. claimIds are metadata.
  assert.ok(words <= 850, `homepage source text is ${words} words; the budget is 850 (was 899 before the 2026-10-14 trim)`);
  const legitimacy = (all.match(/licen[sc]|verif/gi) ?? []).length;
  // 2026-10-20: 9 -> 10, the existing link label "How to Verify Us" moved from web code into this source.
  assert.ok(legitimacy <= 10, `legitimacy wording (licen*/verif*) appears ${legitimacy} times; the budget is 10 (was 14)`);
}

console.log("home-source-integrity.test.mjs: all assertions passed");

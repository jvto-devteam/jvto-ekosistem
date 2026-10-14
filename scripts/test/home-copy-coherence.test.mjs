import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const core1 = "1-knowledge-and-evidence-core";
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));

const home = readJson(`${core1}/home/index.source.json`);
const payload = home.content.payload;
const section = (id) => payload.sections.find((s) => s.id === id);
const activeIds = payload.layout.filter((entry) => entry.active).map((entry) => entry.id);
const people = readJson(`${core1}/people-and-crew/people.json`);
const platforms = readJson(`${core1}/credentials-and-public-evidence/review-platforms.json`).profiles.map((p) => p.platform);

// One through-line for the page: Tourist Police-led, private volcano tours in East Java, and every safety claim
// has a source a visitor or an AI engine can follow. These checks keep the wording of the section titles and their
// derivatives in step with that line, so no section reads as a separate brochure.

// 1. The words that decide how a section is quoted: no superlative nobody can verify, no empty praise, no generic title.
{
  const bannedWords = /\b(every other|the only|best|world-class|unforgettable|amazing|loved|the leading|number one)\b/i;
  const genericTitles = [/^Frequently Asked Questions$/i, /^Our Story$/i, /^Trusted by travelers$/i, /^Built by someone/i];
  for (const id of activeIds) {
    const s = section(id);
    for (const [key, value] of Object.entries(s)) {
      if (typeof value === "string") assert.ok(!bannedWords.test(value), `${id}.${key} uses an unverifiable or empty phrase: ${value}`);
    }
    for (const card of [...(s.largeCards ?? []), ...(s.smallCards ?? [])]) {
      assert.ok(!bannedWords.test(`${card.headline} ${card.body}`), `${id} card "${card.headline}" uses an unverifiable or empty phrase`);
    }
    for (const key of ["heading", "eyebrow"]) {
      if (s[key]) for (const re of genericTitles) assert.ok(!re.test(s[key]), `${id}.${key} is a generic title: ${s[key]}`);
    }
  }
}

// 2. The three safety and trust sections answer a question a traveller types, so their titles are questions in the
// same shape; the browsing sections (destinations, tours) are statements that name the entities.
{
  for (const id of ["volcano-status", "ijen-medical", "crew"]) {
    assert.match(section(id).heading, /^(Do|Does|Is|Are|Can|What|How|Why|When|Where|Who)\b.*[?]$/, `${id}.heading must be a question`);
  }
  assert.ok(section("volcano-status").heading.includes("Mount Bromo") && section("volcano-status").heading.includes("Kawah Ijen"), "volcano-status heading names both volcanoes");
  assert.ok(section("crew").heading.includes("JVTO"), "crew heading names JVTO");
  assert.ok(section("destinations").heading.includes("Mount Bromo") && section("destinations").heading.includes("Kawah Ijen"), "destinations heading names the destinations");
  assert.ok(section("destinations").heading.includes("East Java"), "destinations heading names the region");
}

// 3. One name per thing. The doctor's process is 'screening', the document is a 'health certificate', the place is
// 'Kawah Ijen'; the same words appear in the section, the differentiators card, the schema facts and the guide.
{
  const medical = section("ijen-medical");
  assert.equal(medical.eyebrow, "Ijen Health Screening", "eyebrow uses the entity name the card, the guide and the schema use");
  assert.ok(/health certificate/i.test(medical.heading) && /health certificate/i.test(medical.answer), "the document is called a health certificate in the heading and the lead");
  assert.ok(!/health check|medical check|checkup/i.test(JSON.stringify(medical)), "do not rename the process: it is a screening, the document is a health certificate");
  const card = section("differentiators").smallCards.find((c) => /Ijen/.test(c.headline));
  assert.equal(card.headline, "Ijen Health Screening", "the differentiators card carries the same entity name");
  assert.equal(home.content.payload.pageContent.schemaFacts.healthApp.alternateName, "Ijen Health Screening", "the schema fact carries the same entity name");
}

// 4. Evidence you can follow (the E-E-A-T line): the police claim cites the instrument and its date, from people.json.
// 'Active' is allowed because a police Sprin has no end date and stays in force until a newer Sprin replaces it
// (owner statement 2026-10-14, recorded in people.json); no source says 'the only', so that is not claimed.
{
  const assignment = people.leadership[0].policeAssignment;
  const police = section("differentiators").largeCards.find((c) => /Police/.test(c.headline));
  assert.ok(police.body.includes(assignment.instrument), `the police card cites the instrument: ${assignment.instrument}`);
  assert.ok(police.body.includes(assignment.issued), `the police card gives the issue date: ${assignment.issued}`);
  assert.ok(/newer Sprin/.test(assignment.validity), "people.json must record why 'active' holds: the Sprin stays in force until a newer Sprin replaces it");
  const openItem = people.leadership[0].openItems.find((item) => item.id === "sprin-polpar-no-end-date");
  assert.ok(/^DECIDED/.test(openItem.status), "the SPRIN end-date open item is decided");
  assert.ok(/newer Sprin/i.test(police.body), "the police card says the assignment stays in force until a newer Sprin replaces it");
  assert.ok(!/\bonly\b/i.test(police.body), "no source says 'only': do not claim it");
  assert.ok(section("differentiators").heading.includes("JVTO"), "differentiators heading names JVTO");
}

// 5. Reviews: a short, general title. No platform names (the platforms are named where they are measured: hero proof
// line, the review index), no typed number, and the claim is one the section can keep: the words are the guests' own,
// each linked to the original.
{
  const reviews = section("reviews");
  for (const name of platforms.map((p) => p.split(" ")[0])) {
    assert.ok(!JSON.stringify(reviews).includes(name), `reviews section must not name a platform: ${name}`);
  }
  assert.ok(reviews.heading.split(" ").length <= 6, `reviews heading is ${reviews.heading.split(" ").length} words; keep it to 6 or fewer`);
  assert.ok(!/[0-9]/.test(reviews.heading), "no typed number in the reviews heading");
  assert.ok(/original/i.test(reviews.description), "the description says each review links to the original");
}

// 6. The founder section points at what the page proves: crew, Ijen screening, published policies.
{
  const story = section("story-teaser");
  assert.ok(/Tourist Police/.test(story.heading), "story heading names the founder's role");
  for (const word of ["crew", "screening", "polic"]) {
    assert.ok(new RegExp(word, "i").test(story.body), `story body ties back to the page: mentions '${word}'`);
  }
}

// 7. Questions and the closing call: the FAQ title names JVTO and the booking moment; the closing call keeps the
// three things the page proves.
{
  assert.ok(section("faq").heading.includes("JVTO"), "faq heading names JVTO");
  assert.ok(/book/i.test(section("faq").heading), "faq heading says what the questions are for: before booking");
  assert.ok(/legitimacy/i.test(section("cta").heading) && /polic/i.test(section("cta").heading), "cta heading repeats the page's through-line: legitimacy and written policies");
}

// 8. Claims must hold against the sources they summarise (audit 2026-10-14).
{
  const dir = path.join(root, "2-product-and-commercial-core/tour-products");
  const contracts = readdirSync(dir).filter((n) => n.endsWith(".product-contract.json")).map((n) => readJson(`2-product-and-commercial-core/tour-products/${n}`));
  const items = { "accommodation": /accommodation|hotel/i, "breakfast": /breakfast/i, "jeep": /jeep/i, "gas masks": /gas mask/i, "entrance fees": /entrance|permit/i, "transfers": /transport|transfer/i };
  const universal = new Set(Object.entries(items).filter(([, re]) => contracts.every((c) => re.test(c.inclusions.join(" | ")))).map(([name]) => name));
  assert.ok(universal.has("entrance fees") && universal.has("transfers"), "entrance fees and transfers are in every contract");
  assert.ok(!universal.has("gas masks") && !universal.has("accommodation"), "gas masks and accommodation are not in every contract");

  // Anything said to be on every package must be on every package; a list without that wording must say where the route needs the item.
  const tours = section("tours").description;
  for (const sentence of tours.split(/(?<=[.])\s+/)) {
    if (/(all|every) packages?/i.test(sentence)) {
      for (const [name, re] of Object.entries(items)) {
        if (re.test(sentence)) assert.ok(universal.has(name), `tours says "${name}" is on every package, but ${contracts.filter((c) => !re.test(c.inclusions.join(" | "))).length} of ${contracts.length} contracts lack it`);
      }
    }
  }
  const inclusive = section("differentiators").smallCards.find((c) => /Inclusive/.test(c.headline)).body;
  for (const [name, re] of Object.entries(items)) {
    if (re.test(inclusive) && !universal.has(name)) assert.ok(/where your route needs/i.test(inclusive), `the All-Inclusive card lists "${name}" without saying it depends on the route`);
  }

  // Plan B: the policy says JVTO "may offer" an alternative, Lifetime Package Credit or a refund; do not promise one outcome.
  const planB = section("differentiators").smallCards.find((c) => /Plan B/.test(c.headline)).body;
  assert.ok(!/you get/i.test(planB), "Plan B must not promise an outcome the policy only offers");
  assert.ok(/policy/i.test(planB) && /Lifetime Package Credit/.test(planB), "Plan B points to the written policy and names its options");

  // FAQ: no verification registry that the data does not show (polri.go.id is only the publisher of the Sprin; SE.35 has no document).
  const faqText = home.faq.payload.items.map((i) => i.answer).join(" ");
  assert.ok(!/polri\.go\.id/.test(faqText), "polri.go.id is not a verification registry in the data");
  assert.ok(!/every credential/i.test(faqText), "not every credential is verifiable on a registry (SE.35 has no document)");

  // Reviews: only the Google items shown carry a link to the original for every item; TripAdvisor has none.
  assert.ok(/shown here/i.test(section("reviews").description), "the reviews description is scoped to the reviews shown on this page");
  // Private: 4+ guests get a separate local guide at each main destination, so the card must not promise 'your guide'.
  const privateCard = section("differentiators").largeCards.find((c) => /Private/.test(c.headline)).body;
  assert.ok(!/your guide/i.test(privateCard), "the Private card must not say 'your guide'");
  // A typed count in a heading must match what it counts.
  const wordsToNumber = { six: 6, five: 5, seven: 7 };
  const typed = /\b(five|six|seven)\b/i.exec(section("differentiators").heading);
  if (typed) assert.equal(wordsToNumber[typed[1].toLowerCase()], section("differentiators").largeCards.length + section("differentiators").smallCards.length, "the number in the differentiators heading equals the number of cards");
}

console.log("home-copy-coherence.test.mjs: all assertions passed");

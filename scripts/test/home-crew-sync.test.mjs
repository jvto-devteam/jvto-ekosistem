import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const core1 = "1-knowledge-and-evidence-core";
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));

const home = readJson(`${core1}/home/index.source.json`);
const crew = home.content.payload.sections.find((s) => s.id === "crew");
const people = readJson(`${core1}/people-and-crew/people.json`);

assert.ok(crew, "home source has no crew section");
const text = JSON.stringify(crew);

// The section names nobody and counts nobody: the roster is people.json through getPublicCrew(), the review
// counts are derived from the reviews corpus. Anything typed here would drift (the per-crew '4.94/5 across
// 17 reviews' that was really 5.00 from 19 is the reason).
{
  assert.ok(crew.eyebrow && crew.heading && crew.description, "crew: eyebrow, heading and description are required");
  assert.ok(crew.description.includes("{CREW_ROSTER_COUNT}"), "the roster size is the token {CREW_ROSTER_COUNT}");
  assert.ok(crew.description.includes("{CREW_NAMED_REVIEW_COUNT}"), "the number of reviews naming crew is the token {CREW_NAMED_REVIEW_COUNT}");
  assert.ok(crew.perCrewLabel?.includes("{CREW_REVIEW_COUNT}"), "each card shows its own count through {CREW_REVIEW_COUNT}");
  assert.ok(!/[^{A-Z_]\b(7|11|seven|eleven|four|4)\b (guides|drivers|crew)/i.test(text), "do not type the size of the crew");
  const everyone = [...people.crew.roster, ...people.crew.unpublished].map((m) => m.name.split(" ")[0].toLowerCase());
  for (const name of everyone) {
    assert.ok(!new RegExp(`\\b${name}\\b`, "i").test(text), `crew section must not name ${name}: names come from people.json`);
  }
}

// Owner decision 2026-10-13: the crew are permanent JVTO staff. The proof offered to a visitor is what guests
// say, not a card number. KTA is HPWKI membership; it appears once, as membership, and never as a number or scan.
{
  assert.ok(/permanent/i.test(text) && /freelanc/i.test(text), "state plainly that the crew are permanent staff, not freelancers");
  assert.ok(!/\bKTA\b|\bNIK\b|\bKTP\b/.test(text), "no KTA, NIK or KTP on the homepage: membership is stated as HPWKI");
  assert.ok(/HPWKI/.test(crew.membershipLine ?? ""), "membershipLine must mention HPWKI");
  assert.equal(crew.teamLink?.href, "/why-jvto/our-team", "team link must point at the crew hub");
  assert.ok(existsSync(path.join(root, core1, "why-jvto/our-team.source.json")), "the crew hub page source is missing");
  assert.equal(crew.reviewsLink?.href, "/why-jvto/reviews", "reviews link must point at the review index");
}

// Owner decision 2026-10-14: the homepage crew section shows no review text. Matched reviews live on a separate
// page; the homepage only counts them (tokens) and links there.
{
  assert.equal(crew.reviewPick, undefined, "crew must not carry reviewPick: no review text on the homepage crew section");
  assert.equal(crew.guestNameFormat, undefined, "crew must not carry a guest name format: no guest names on the homepage crew section");
}

// Unpublished crew never become visible through this section: the roster flag is the gate.
{
  const published = people.crew.roster.filter((m) => m.public !== false && m.rendered !== false);
  assert.ok(published.length >= 1, "no published crew in people.json");
  assert.ok(people.crew.unpublished.every((m) => m.public === false || m.rendered === false), "unpublished crew must carry public:false or rendered:false");
}

console.log("home-crew-sync.test.mjs: all assertions passed");

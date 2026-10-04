import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPersonNode } from "../lib/build-person.mjs";
import { entityFullNode } from "../lib/external-entities.mjs";
import { crewReviewCount, crewReviewPlatforms, resolveCrewTokens } from "../lib/crew-review-tokens.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// Real production shapes: Anjas' roster record, and reviews that name him.
const ANJAS = {
  code: "anjas",
  name: "Anjas",
  role: "guide",
  languages: ["Indonesian", "English"],
  specialties: ["Blue Fire photography", "astrophotography"],
  kta: { id: "KTA-G-2024-006", credentialType: "HPWKI licence (KTA)", issuer: "HPWKI", credentialState: "confirmed" },
};
const REVIEWS = [
  { id: 1, platform: "Google", date: "2026-01-02", star: 5, review: "Anjas was great.", customerName: "A", crewCodes: ["anjas"] },
  { id: 2, platform: "Trustpilot", date: "2026-01-03", star: 5, review: "Anjas again.", customerName: "B", crewCodes: ["anjas", "kiki"] },
  { id: 3, platform: "Google", date: "2026-01-04", star: 5, review: "Anjas third.", customerName: "C", crewCodes: ["anjas"] },
  { id: 4, platform: "TripAdvisor", date: "2026-01-05", star: 5, review: "", customerName: "D", crewCodes: ["anjas"] }, // no text: not a node
  { id: 5, platform: "TripAdvisor", date: "2026-01-06", star: 5, review: "Only Kiki.", customerName: "E", crewCodes: ["kiki"] },
];

// Person node states what the profile already shows.
{
  const node = buildPersonNode(ANJAS, "https://javavolcano-touroperator.com/why-jvto/our-team/anjas", { byAlias: new Map(), byKey: new Map(), emitted: new Map() }, "/why-jvto/our-team/anjas", REVIEWS);
  assert.equal(node.jobTitle, "Tour Guide", "bare role becomes a title");
  assert.deepEqual(node.knowsLanguage, ["Indonesian", "English"]);
  assert.deepEqual(node.knowsAbout, ["Blue Fire photography", "astrophotography"]);
  assert.equal(node.worksFor["@id"].endsWith("#organization"), true);
  assert.equal(node.sameAs, undefined, "no personal sameAs (G1)");
  const driver = buildPersonNode({ ...ANJAS, role: "driver" }, "https://x/y", { byAlias: new Map(), byKey: new Map(), emitted: new Map() }, "/r", []);
  assert.equal(driver.jobTitle, "Tour Driver");
  // The count in the sentence must equal the Review nodes in the graph.
  assert.equal(node.review.length, crewReviewCount("anjas", REVIEWS));
  assert.equal(node.review.length, 3);
}

// Missing languages/specialties omit the property instead of emitting [].
{
  const node = buildPersonNode({ code: "x", name: "X", role: "guide" }, "https://x/y", { byAlias: new Map(), byKey: new Map(), emitted: new Map() }, "/r", []);
  assert.equal("knowsLanguage" in node, false);
  assert.equal("knowsAbout" in node, false);
}

// Tokens resolve from the corpus.
{
  assert.equal(crewReviewPlatforms("anjas", REVIEWS), "Google and Trustpilot");
  assert.equal(crewReviewPlatforms("kiki", REVIEWS), "TripAdvisor and Trustpilot");
  const source = {
    route: "/why-jvto/our-team/anjas",
    meta: { answerFirst: "Named in {CREW_REVIEW_COUNT} guest reviews across {CREW_REVIEW_PLATFORMS}, each linked." },
  };
  const out = resolveCrewTokens(source, REVIEWS);
  assert.equal(out.meta.answerFirst, "Named in 3 guest reviews across Google and Trustpilot, each linked.");
  assert.equal(source.meta.answerFirst.includes("{CREW_REVIEW_COUNT}"), true, "input not mutated");
  // No token: untouched, same object.
  const plain = { route: "/why-jvto/our-team/anjas", meta: { answerFirst: "Anjas is a guide." } };
  assert.equal(resolveCrewTokens(plain, REVIEWS), plain);
  // A count that resolves to 0 must fail loudly, never ship "Named in 0".
  assert.throws(() => resolveCrewTokens({ route: "/why-jvto/our-team/nobody", meta: { answerFirst: "Named in {CREW_REVIEW_COUNT} guest reviews across {CREW_REVIEW_PLATFORMS}." } }, REVIEWS), /refusing/);
}

// HPWKI node carries the decree its profile pages print.
{
  const hpwki = {
    key: "hpwki",
    id: "https://javavolcano-touroperator.com/entity/#org-hpwki",
    schemaType: "Organization",
    canonicalName: "Himpunan Pelaku Wisata Khusus Ijen (HPWKI)",
    legalRegistration: { legalName: "Himpunan Pelaku Wisata Khusus Ijen", decreeNumber: "AHU-0001072.AH.01.07.TAHUN 2024" },
  };
  const node = entityFullNode(hpwki, { byKey: new Map(), emitted: new Map() }, "/verify-jvto/legal");
  assert.equal(node.legalName, "Himpunan Pelaku Wisata Khusus Ijen");
  assert.equal(node.identifier.value, "AHU-0001072.AH.01.07.TAHUN 2024");
  assert.equal(node.identifier["@type"], "PropertyValue");
  const plain = entityFullNode({ key: "detik", id: "https://x/#d", canonicalName: "Detik.com" }, { byKey: new Map(), emitted: new Map() }, "/r");
  assert.equal("identifier" in plain, false, "records without a legal registration are unchanged");
}

// Source files: no crew profile may hard-code a review count again.
{
  const { readdir } = await import("node:fs/promises");
  const dir = path.join(ROOT, "1-knowledge-and-evidence-core/why-jvto");
  const files = (await readdir(dir)).filter((f) => /^our-team-.+\.source\.json$/.test(f));
  const roster = JSON.parse(await readFile(path.join(ROOT, "1-knowledge-and-evidence-core/people-and-crew/people.json"), "utf8")).crew.roster;
  assert.equal(files.length, roster.length, "one our-team-*.source.json per published crew member");
  for (const f of files) {
    const meta = JSON.parse(await readFile(path.join(dir, f), "utf8")).meta;
    assert.equal(/Named in \d+ guest reviews/.test(meta.answerFirst), false, `${f} hard-codes a review count`);
    assert.equal(meta.answerFirst.includes("{CREW_REVIEW_COUNT}"), true, `${f} lost its count token`);
  }
}

console.log("crew-profile-graph.test.mjs: all assertions passed");

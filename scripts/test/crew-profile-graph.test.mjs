import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as personModule from "../lib/build-person.mjs";
const { buildPersonNode } = personModule;
import { entityFullNode } from "../lib/external-entities.mjs";
import { crewReviewCount, crewReviewPlatforms, resolveCrewTokens, resolveRosterTokens, rosterTokenValues } from "../lib/crew-review-tokens.mjs";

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
  assert.equal(node.sameAs, undefined, "sameAs only when the record carries social links from the source (owner decision 2026-10-14); never guessed");
  const linked = buildPersonNode({ ...ANJAS, sameAs: ["https://www.instagram.com/anjasstywn"] }, "https://javavolcano-touroperator.com/why-jvto/our-team/anjas", { byAlias: new Map(), byKey: new Map(), emitted: new Map() }, "/why-jvto/our-team/anjas", REVIEWS);
  assert.deepEqual(linked.sameAs, ["https://www.instagram.com/anjasstywn"]);
  assert.equal(linked.url, "https://javavolcano-touroperator.com/why-jvto/our-team/anjas");
  assert.equal(linked.interactionStatistic.userInteractionCount, 3, "the statistic is the count of reviews naming this person");
  const driver = buildPersonNode({ ...ANJAS, role: "driver" }, "https://x/y", { byAlias: new Map(), byKey: new Map(), emitted: new Map() }, "/r", []);
  assert.equal(driver.jobTitle, "Tour Driver");
  // The count in the sentence ("Named in N reviews") equals the Person's ReviewAction count.
  // T35 (2026-12-08): no Review node is about a Person; the per-person Review builder is gone.
  assert.equal(node.review, undefined, "Person has no review property in schema.org");
  assert.equal("crewReviewNodes" in personModule, false, "the Review-of-a-Person builder stays removed");
  assert.equal(crewReviewCount("anjas", REVIEWS), 3);
  assert.equal(node.interactionStatistic.userInteractionCount, crewReviewCount("anjas", REVIEWS));
  assert.equal(node.interactionStatistic.interactionType, "https://schema.org/ReviewAction");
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

// The KTA card scans the inventory holds are stated on the credential, with the scan's own hash; people without a scan
// get no invented URL (their slot stays open in people.json crewCredentialSlots).
{
  const { loadEvidenceLedger } = await import("../lib/evidence-ledger.mjs");
  const ledger = await loadEvidenceLedger(ROOT);
  const roster = JSON.parse(await readFile(path.join(ROOT, "1-knowledge-and-evidence-core/people-and-crew/people.json"), "utf8")).crew.roster;
  let withScan = 0;
  for (const m of roster) {
    const graph = JSON.parse(await readFile(path.join(ROOT, `5-experience-engine/json-ld/pages/why-jvto__our-team__${m.code}.schema-output.json`), "utf8")).json_ld["@graph"];
    const person = graph.find((n) => n["@id"].endsWith("#person"));
    const kta = person.hasCredential.find((c) => c.identifier?.propertyID === "KTA");
    const scan = ledger.get(`kta-${m.code}`);
    if (scan) {
      withScan += 1;
      assert.equal(kta.url, scan.imageUrl, `${m.code}: KTA credential links its scan`);
      assert.equal(kta.image.identifier.value, scan.sha256, `${m.code}: scan hash is the inventory's`);
      assert.equal(kta.additionalProperty, undefined, `${m.code}: no additionalProperty on a credential`);
    } else {
      assert.equal(kta.url, undefined, `${m.code}: no scan in the inventory, so no url is invented`);
    }
    for (const r of person.review ?? []) if (r.image) assert.match(r.image.contentUrl, /^https:\/\//, `${m.code}: review photo is absolute`);
  }
  assert.equal(withScan, 5, "five crew KTA scans are in the inventory today");
}

// Roster tokens are resolved at render time from the published roster (2026-12-10): no typed
// crew count or guide name list in any source, and no raw token in any output.
{
  const people = JSON.parse(await readFile(path.join(ROOT, "1-knowledge-and-evidence-core/people-and-crew/people.json"), "utf8"));
  const published = people.crew.roster.filter((m) => m.public !== false && m.rendered !== false);
  const v = rosterTokenValues(published);
  assert.equal(v.CREW_ROSTER_COUNT, v.GUIDE_COUNT + v.DRIVER_COUNT, "roster = guides + drivers");
  assert.equal(v.GUIDE_NAMES.split(", ").length, v.GUIDE_COUNT, "one name per published guide");
  for (const m of people.crew.unpublished ?? []) {
    assert.ok(!v.GUIDE_NAMES.includes(String(m.name)), `unpublished ${m.name} never named (G2)`);
  }
  const out = resolveRosterTokens(
    { route: "/x", meta: { answerFirst: "{CREW_ROSTER_COUNT} crew: {GUIDE_COUNT} guides, {DRIVER_COUNT} drivers ({GUIDE_NAMES})." }, keep: "{GOOGLE_RATING}" },
    published,
  );
  assert.equal(out.meta.answerFirst, `${v.CREW_ROSTER_COUNT} crew: ${v.GUIDE_COUNT} guides, ${v.DRIVER_COUNT} drivers (${v.GUIDE_NAMES}).`);
  assert.equal(out.keep, "{GOOGLE_RATING}", "web-resolved tokens are left for jvto-web");
  assert.throws(() => resolveRosterTokens({ route: "/x", t: "{GUIDE_COUNT}" }, []), /resolves to nothing/);
}

console.log("crew-profile-graph.test.mjs: all assertions passed");

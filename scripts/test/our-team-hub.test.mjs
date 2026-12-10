import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const ORIGIN = "https://javavolcano-touroperator.com";
const PAGES = "5-experience-engine/json-ld/pages";

const people = readJson("1-knowledge-and-evidence-core/people-and-crew/people.json");
const roster = people.crew.roster.filter((m) => m.public !== false && m.rendered !== false);
const hubSource = readJson("1-knowledge-and-evidence-core/why-jvto/our-team.source.json");
const reviews = readJson("1-knowledge-and-evidence-core/credentials-and-public-evidence/reviews.json").reviews;
const personId = (code) => `${ORIGIN}/why-jvto/our-team/${code}#person`;

// The social links the hub source carries, per roster code (matched on first name, which equals the code).
const hubItems = [];
(function walk(x) {
  if (Array.isArray(x)) x.forEach(walk);
  else if (x && typeof x === "object") {
    if (x.name && x.role && (x.instagram !== undefined || x.facebook !== undefined)) hubItems.push(x);
    Object.values(x).forEach(walk);
  }
})(hubSource);
const linksFor = (code) => {
  const item = hubItems.find((i) => i.name.toLowerCase() === code);
  return item ? [item.instagram, item.facebook].filter((u) => typeof u === "string" && /^https:\/\//.test(u)) : [];
};

// 1. One id for a crew member: /why-jvto/our-team/<code>#person. The old /#crew-<code> must not be an id anywhere.
{
  for (const m of roster) assert.equal(hubItems.filter((i) => i.name.toLowerCase() === m.code).length, 1, `hub source has exactly one card for ${m.code}`);
  for (const file of readdirSync(path.join(root, PAGES))) {
    const text = readFileSync(path.join(root, PAGES, file), "utf8");
    assert.ok(!new RegExp(`"@id": "${ORIGIN}/#crew-[a-z]+"`).test(text), `${file} still uses the retired /#crew-<code> id`);
  }
}

// 2. The hub says who the crew are, in the graph, written once (here).
{
  const graph = readJson(`${PAGES}/why-jvto__our-team.schema-output.json`).json_ld["@graph"];
  const page = graph.find((n) => n["@id"] === `${ORIGIN}/why-jvto/our-team#webpage`);
  assert.ok([].concat(page["@type"]).includes("CollectionPage"), "hub is a CollectionPage");
  assert.deepEqual(page.mainEntity, { "@id": `${ORIGIN}/why-jvto/our-team#crew-index` }, "the hub's main entity is the crew list");
  const list = graph.find((n) => n["@id"] === `${ORIGIN}/why-jvto/our-team#crew-index`);
  assert.ok(list && [].concat(list["@type"]).includes("ItemList"), "hub graph has the crew ItemList");
  assert.equal(list.numberOfItems, roster.length);
  assert.equal(list.itemListElement.length, roster.length);
  list.itemListElement.forEach((entry, i) => assert.equal(entry.position, i + 1));
  for (const m of roster) {
    const entry = list.itemListElement.find((e) => e.item["@id"] === personId(m.code));
    assert.ok(entry, `${m.code} is in the crew list`);
    assert.equal(entry.item["@type"], "Person");
    assert.equal(entry.item.name, m.name);
    assert.equal(entry.item.url, `${ORIGIN}/why-jvto/our-team/${m.code}`);
    assert.equal(entry.item.jobTitle, m.role === "driver" ? "Tour Driver" : "Tour Guide", `${m.code} jobTitle`);
    assert.deepEqual(entry.item.sameAs ?? [], linksFor(m.code), `${m.code}: sameAs is exactly the social links in the source`);
  }
}

// 3. Each profile's Person states what the data supports, nothing typed by hand.
{
  for (const m of roster) {
    const graph = readJson(`${PAGES}/why-jvto__our-team__${m.code}.schema-output.json`).json_ld["@graph"];
    const person = graph.find((n) => n["@id"] === personId(m.code));
    assert.ok(person, `${m.code}: Person node`);
    assert.equal(person.url, `${ORIGIN}/why-jvto/our-team/${m.code}`, `${m.code}: url`);
    assert.deepEqual(person.sameAs ?? [], linksFor(m.code), `${m.code}: sameAs matches the source links`);
    assert.ok(person.memberOf, `${m.code}: memberOf HPWKI comes from the KTA record`);
    for (const image of person.image ?? []) assert.match(image.url, /^https:\/\//, `${m.code}: image url is absolute`);
    const counted = reviews.filter((r) => Array.isArray(r.crewCodes) && r.crewCodes.includes(m.code) && typeof r.review === "string" && r.review.trim()).length;
    const aboutPerson = graph.filter((n) => n["@type"] === "Review" && n.itemReviewed?.["@id"] === person["@id"]);
    assert.equal(person.review, undefined, `${m.code}: Person has no review property (schema.org)`);
    // T35 (2026-12-08): no Review is about a Person; the count lives only in interactionStatistic.
    assert.equal(aboutPerson.length, 0, `${m.code}: no Review node names the Person`);
    assert.equal(graph.filter((n) => n["@type"] === "Review").length, 0, `${m.code}: no Review nodes on a crew profile`);
    assert.ok(counted > 0, `${m.code}: sanity, reviews name this crew member`);
    assert.equal(person.interactionStatistic?.userInteractionCount, counted, `${m.code}: interactionStatistic is the same count`);
    assert.equal(person.aggregateRating, undefined, "no per-person aggregateRating (decision reviewCorrelation.note)");
  }
}

// 4. The organization names its staff as nodes, not bare references that dangle on the homepage.
{
  const home = readJson(`${PAGES}/home.schema-output.json`).json_ld["@graph"].find((n) => n["@id"] === `${ORIGIN}/#organization`);
  assert.equal(home.employee.length, roster.length);
  for (const m of roster) {
    const e = home.employee.find((x) => x["@id"] === personId(m.code));
    assert.ok(e, `${m.code} is an employee`);
    assert.equal(e["@type"], "Person");
    assert.equal(e.name, m.name);
    assert.equal(e.url, `${ORIGIN}/why-jvto/our-team/${m.code}`);
  }
}

// 5. Evidence is added beside the owner's text, never in place of it (CLAUDE.md working rule). These phrases were on
// the page before the evidence work and must still be there; the generated evidence table and the BBKSDA link sit beside them.
{
  const output = JSON.stringify(readJson(`5-experience-engine/public-website/pages/why-jvto__our-team.website-output.json`));
  for (const phrase of [
    "Precision Professional",
    "Senior Touring Specialist",
    "Reliability Anchor",
    "KTA-D-2024-011",
    // Owner decision 2026-10-17: the per-crew claim of SAR training had no per-crew record, so the sentence now states
    // the association-level fact (BBKSDA trained 250 HPWKI guides at Paltuding, 20-22 May 2024), which has a source.
    "Paltuding on 20–22 May 2024",
    // Owner 2026-12-10: the uniqueness sentence became the evidence it rested on (decision police-claim-evidence-anchored-2026-12-10).
    "Detik.com reported on his Tourist Police duty on 14 March 2021",
    "Many trips run smoother with a clear pairing",
  ]) {
    assert.ok(output.includes(phrase), `owner text was removed from the hub: ${phrase}`);
  }
  // Owner decision all-guides-attended-bbksda-training (state/goals.json, 2026-10-17): every guide took part in the training and the
  // KTA licence is the proof, so the page says so. It still must not use the old 'completed SAR training' wording, and each of the
  // guides it speaks for must have a KTA record in people.json (checked below with the roster).
  assert.ok(!output.includes("completed BBKSDA-supervised SAR"), "the old per-crew wording is gone");
  assert.ok(output.includes("took part in the BBKSDA-supervised"), "the page states that the guides took part in the BBKSDA-supervised training");
  assert.ok(output.includes("ksdae.kehutanan.go.id/publikasi/artikel/pelatihan-pemandu-kawah-ijen"), "the BBKSDA report is linked beside the training sentence");
  assert.ok(output.includes("| Crew | Named in | In a guest's words |"), "the generated evidence table is on the page");
  assert.ok(!output.includes("CREW_EVIDENCE_TABLE"), "the table token is resolved");
  // S-CREW 2026-11-09: internal database ids are not visitor text (publicFieldAllowlist.doNotPublish internalDbId);
  // the KTA numbers they sat beside stay. The operations table (who does what, on which route) is generated.
  assert.ok(!/\(DB \d+\)/.test(output), "no internal (DB nn) id in the visible text");
  assert.ok(output.includes("| Crew | Destinations guests name them at (reviews) | Licence and training |"), "the operations table is on the page");
  assert.ok(!output.includes("CREW_OPERATIONS_TABLE"), "the operations token is resolved");
  // Grouped by role: each role sentence printed exactly once, every crew member has a row.
  for (const role of new Set(roster.map((m) => m.assignmentModel.personRole))) {
    const printed = output.split(`**Role on a trip:** ${role.replace(/"/g, '\\"')}`).length - 1;
    assert.equal(printed, 1, `role printed once: ${role.slice(0, 60)}`);
  }
  for (const m of roster) assert.ok(output.includes(`[${m.name}](/why-jvto/our-team/${m.code}) | ${m.destinationCoverage[0].destination}`), `${m.code}: operations row`);
  // One row per published crew member, each with a count that equals the corpus.
  for (const m of roster) {
    const counted = reviews.filter((r) => Array.isArray(r.crewCodes) && r.crewCodes.includes(m.code) && typeof r.review === "string" && r.review.trim()).length;
    assert.ok(output.includes(`[${m.name}](/why-jvto/our-team/${m.code}) | ${counted} reviews`), `${m.code}: evidence row with ${counted} reviews`);
  }
}

// 6. The language FAQ names who speaks what, and that must be the roster's own data.
{
  const faq = hubSource.faq.payload.items.find((i) => i.question === "Do guides speak English?").answer;
  const english = roster.filter((m) => m.languages.includes("English")).map((m) => m.name.split(" ")[0]);
  const indonesianOnly = roster.filter((m) => !m.languages.includes("English")).map((m) => m.name.split(" ")[0]);
  for (const name of english) assert.ok(faq.includes(name), `${name} speaks English and is named in the language answer`);
  for (const name of indonesianOnly) assert.ok(faq.includes(name), `${name} is named in the language answer`);
  assert.ok(hubSource.faq.payload.items.some((i) => i.question === "Are JVTO guides and drivers staff or freelancers?"), "the staff question is answered");
}

// 7. The page's review date is one date.
{
  const dates = new Set([hubSource.meta.lastReviewed, hubSource.content.payload.meta.lastReviewed, hubSource.content.payload.lastReviewed, hubSource.faq.payload.lastReviewed]);
  assert.equal(dates.size, 1, `the hub carries several review dates: ${[...dates].join(", ")}`);
}

// 8. The graph names the portrait of everyone in the crew list and the association the page says it verifies against.
{
  const graph = readJson(`${PAGES}/why-jvto__our-team.schema-output.json`).json_ld["@graph"];
  const list = graph.find((n) => n["@id"] === `${ORIGIN}/why-jvto/our-team#crew-index`);
  for (const entry of list.itemListElement) {
    assert.match(entry.item.image?.contentUrl ?? "", /^https:\/\//, `${entry.item.name}: portrait is an absolute URL`);
    assert.ok(entry.item.image.caption, `${entry.item.name}: portrait has a caption`);
  }
  const page = graph.find((n) => n["@id"] === `${ORIGIN}/why-jvto/our-team#webpage`);
  assert.equal(page.about.length, 1);
  assert.equal(page.about[0]["@id"], `${ORIGIN}/entity/#org-hpwki`, "the page is about the guide association it cites");
  assert.ok(page.about[0].name, "and the reference names it: no bare pointer");
  assert.equal(page.lastReviewed, hubSource.meta.lastReviewed);
}

console.log("our-team-hub.test.mjs: all assertions passed");

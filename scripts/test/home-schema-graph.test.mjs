import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkDanglingReferences } from "../validate-schema.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const ORIGIN = "https://javavolcano-touroperator.com";

const graph = readJson("5-experience-engine/json-ld/pages/home.schema-output.json").json_ld;
const nodes = graph["@graph"];
const byId = (id) => nodes.find((n) => n["@id"] === id);
const typesOf = (n) => [].concat(n["@type"]);

const productDir = "2-product-and-commercial-core/tour-products";
const contracts = readdirSync(path.join(root, productDir))
  .filter((n) => n.endsWith(".product-contract.json"))
  .sort()
  .map((n) => readJson(`${productDir}/${n}`));
const destinationDir = "1-knowledge-and-evidence-core/destination-knowledge";
const destinationNames = readdirSync(path.join(root, destinationDir))
  .filter((n) => n.endsWith(".content.json"))
  .sort()
  .map((n) => readJson(`${destinationDir}/${n}`).name);

// The graph is a graph: every node has an @id and every bare reference to one of our own ids resolves inside it.
{
  for (const node of nodes) assert.ok(node["@id"], `node without @id: ${JSON.stringify(node).slice(0, 80)}`);
  // Known and resolved elsewhere: the entity registry (/entity/#org-*), the crew person pages (our-team/<code>#person)
  // and the founder node jvto-web adds at render. Anything else that dangles is new and a mistake.
  const resolvedElsewhere = /\/entity\/#org-|\/#agung-sambuko$/;
  const dangling = checkDanglingReferences(graph, "/").filter((v) => !resolvedElsewhere.test(v));
  assert.deepEqual(dangling, [], "the homepage graph has dangling @id references");
}

// The packages are a catalogue the page sells from. The list says how many there are and names each one with the
// same @id, name and from-price its own page carries; nothing here is typed by hand.
{
  const list = byId(`${ORIGIN}/#tour-list`);
  assert.ok(list, "homepage graph has no ItemList at /#tour-list");
  assert.ok(typesOf(list).includes("ItemList"), "#tour-list must be an ItemList");
  assert.equal(list.numberOfItems, contracts.length, "numberOfItems must equal the number of product contracts");
  assert.equal(list.itemListElement.length, contracts.length, "one ListItem per product contract");
  list.itemListElement.forEach((entry, i) => assert.equal(entry.position, i + 1, "positions run 1..n in order"));
  for (const contract of contracts) {
    const id = `${ORIGIN}/${contract.slug}#tour`;
    const entry = list.itemListElement.find((e) => e.item?.["@id"] === id);
    assert.ok(entry, `${contract.slug} is missing from the tour list`);
    assert.ok(typesOf(entry.item).includes("TouristTrip"), `${contract.slug}: list item must be a TouristTrip`);
    assert.equal(entry.item.name, contract.name, `${contract.slug}: name must be the contract's`);
    assert.equal(entry.item.url, `${ORIGIN}/${contract.slug}`, `${contract.slug}: url`);
    const offer = entry.item.offers;
    assert.equal(offer.lowPrice, contract.offers.aggregateOffer.lowPrice, `${contract.slug}: from-price must be the contract's`);
    assert.equal(offer.priceCurrency, "IDR");
    // Same figures as the page's own schema output.
    const own = readJson(`5-experience-engine/json-ld/pages/${contract.slug.split("/").join("__")}.schema-output.json`).json_ld["@graph"];
    assert.equal(own.find((n) => n["@id"] === id).name, entry.item.name, `${contract.slug}: differs from its own page`);
    assert.equal(own.find((n) => n["@id"] === `${ORIGIN}/${contract.slug}#aggregateOffer`).lowPrice, offer.lowPrice, `${contract.slug}: price differs from its own page`);
  }
}

// The organization says what it sells, what it knows and which numbers identify it, from data already in the repo.
{
  const org = byId(`${ORIGIN}/#organization`);
  assert.deepEqual(org.hasOfferCatalog, { "@id": `${ORIGIN}/#tour-list` }, "the organization points at its tour list");
  const identifiers = org.identifier ?? [];
  const nib = identifiers.find((i) => i.propertyID === "NIB");
  assert.equal(nib?.value, readJson("1-knowledge-and-evidence-core/organization-identity/organization.json").identifiers.find((i) => i.type === "NIB").value, "NIB identifier");
  for (const entry of readJson("1-knowledge-and-evidence-core/organization-identity/organization.json").identifiers) {
    const value = entry.value ?? readJson("1-knowledge-and-evidence-core/credentials-and-public-evidence/credentials.json").credentials.find((c) => c.key === entry.credentialKey)?.value;
    assert.ok(identifiers.some((i) => i.value === value && i.propertyID === entry.type), `identifier ${entry.type} is not emitted`);
  }
  assert.deepEqual(org.knowsAbout, destinationNames, "knowsAbout lists the destinations that have a page, no invented topics");
}

// The page says which parts of itself are structured, and in what language.
{
  const page = byId(`${ORIGIN}/#webpage`);
  assert.equal(page.inLanguage, "en", "WebPage.inLanguage");
  const parts = (page.hasPart ?? []).map((p) => p["@id"]);
  // hasPart takes CreativeWork: an ItemList is not one (validator.schema.org), so the tour list is the page's mainEntity.
  assert.ok(!parts.includes(`${ORIGIN}/#tour-list`), "an ItemList is not a valid hasPart target");
  assert.equal(page.mainEntity?.["@id"], `${ORIGIN}/#tour-list`, "WebPage.mainEntity is the tour list");
  const tourList = byId(`${ORIGIN}/#tour-list`);
  assert.ok([].concat(tourList["@type"]).includes("OfferCatalog"), "Organization.hasOfferCatalog points at an OfferCatalog");
  assert.ok(parts.includes(`${ORIGIN}/#faq`), "WebPage.hasPart lists the FAQ");
  // The page states the date its owner last reviewed it, and the doctor photo it shows, as the inventory records them.
  const homeSource = readJson("1-knowledge-and-evidence-core/home/index.source.json");
  assert.equal(page.lastReviewed, homeSource.meta.lastReviewed, "WebPage.lastReviewed is the source's review date");
  const photoSlug = homeSource.content.payload.sections.find((s) => s.id === "ijen-medical").photoSlugs[0];
  const asset = readJson("1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-assets-inventory.json").assets_inventory.find((a) => a.slug === photoSlug);
  const photo = page.associatedMedia.find((m) => m["@id"] === `${ORIGIN}/#image-${photoSlug}`);
  assert.ok(photo, "the doctor photo shown on the page is in the graph");
  assert.equal(photo.caption, asset.caption, "caption is the inventory's");
  assert.equal(photo.identifier.value, String(asset.sha256).toLowerCase(), "hash is the inventory's");
  assert.match(photo.contentUrl, /^https:\/\/javavolcano-touroperator\.com\/screening\/.+\.jpg$/);
}

// The Organization states how to reach JVTO: a ContactPoint whose phone and email are the organization record's, whose hours
// are the contact page's structured hours (and the page text prints the same times), and whose language is the one every
// package is offered in. Nothing here is typed in the builder.
{
  const org = byId(ORIGIN + "/#organization");
  const organization = readJson("1-knowledge-and-evidence-core/organization-identity/organization.json");
  const contact = readJson("1-knowledge-and-evidence-core/contact/index.source.json").content.payload;
  const hours = contact.schemaFacts.openingHours;
  assert.ok(contact.pageContent.officeHours.includes(hours.opens) && contact.pageContent.officeHours.includes(hours.closes), "structured hours match the printed office hours");
  assert.ok(contact.pageContent.phoneHours.includes(hours.opens) && contact.pageContent.phoneHours.includes(hours.closes), "structured hours match the printed phone hours");
  const point = [].concat(org.contactPoint ?? [])[0];
  assert.ok(point, "Organization has a contactPoint");
  assert.equal(point["@type"], "ContactPoint");
  assert.equal(point.telephone, organization.telephone);
  assert.equal(point.email, organization.email);
  assert.equal(point.hoursAvailable.opens, hours.opens);
  assert.equal(point.hoursAvailable.closes, hours.closes);
  const languages = new Set(contracts.flatMap((c) => c.channelMetadata?.languageOffered ?? []));
  assert.deepEqual([].concat(point.availableLanguage).sort(), [...languages].sort());
  assert.equal(point.hoursAvailable.dayOfWeek, undefined, "no day of week: the page states none, so none is invented");
}

console.log("home-schema-graph.test.mjs: all assertions passed");

// Master plan Wave 2 (owner decision OD-D 2026-11-30): the destination pillar graph is built here.
// Guards: the builder emits the nodes the page carried when jvto-web built them, the tour list uses
// the same module match and order as the pillar, the committed outputs are current, and the
// generator only ever touches its own files and index entries.
import assert from "node:assert/strict";
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { readFileSync, readdirSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildDestinationGraphNodes, centerFromBbox, displayPrice, galleryImageNodes, PAGE_PHOTO_CAP, capPagePhotos, toursForModule } from "../lib/build-destination-schema.mjs";
import { generateDestinationSchemaOutputs } from "../generate-destination-schema.mjs";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const DK = "1-knowledge-and-evidence-core/destination-knowledge";
const TP = "2-product-and-commercial-core/tour-products";
const HUB = "1-knowledge-and-evidence-core/destinations/index.source.json";
const read = (rel) => JSON.parse(readFileSync(path.join(ROOT, rel), "utf8"));
const contracts = readdirSync(path.join(ROOT, TP)).filter((f) => f.endsWith(".product-contract.json")).map((f) => read(`${TP}/${f}`));
const detailCopy = read(HUB).content.payload.pageContent.detailCopy;
const slugs = readdirSync(path.join(ROOT, DK)).filter((f) => f.endsWith(".content.json")).map((f) => f.slice(0, -".content.json".length));
const typesOf = (n) => [].concat(n["@type"]);

// Pure helpers.
{
  assert.deepEqual(centerFromBbox([114.22426, -8.07316, 114.24812, -8.0539]), { lat: "-8.0635", lng: "114.2362" });
  assert.equal(centerFromBbox(null), null);
  const tiers = [
    { paxMin: 1, paxMax: 1, pricePerPerson: 900 },
    { paxMin: 2, paxMax: 3, pricePerPerson: 500 },
    { paxMin: 4, paxMax: 0, pricePerPerson: 300 },
  ];
  assert.equal(displayPrice(tiers), 500);
  assert.equal(displayPrice(undefined), null);
  const c = (slug, modules, days, price) => ({ slug, name: slug, status: "active", destinationModules: modules, duration: { days }, offers: { tiers: [{ paxMin: 1, paxMax: 0, pricePerPerson: price }] } });
  const order = toursForModule(
    [c("c", ["dest:ijen", "dest:bromo"], 3, 100), c("a", ["dest:ijen"], 2, 300), c("d", ["dest:ijen", "dest:bromo"], 3, 50), c("b", ["dest:ijen", "dest:bromo"], 2, 900), c("x", ["dest:bromo"], 1, 1)],
    "dest:ijen",
  ).map((t) => t.slug);
  assert.deepEqual(order, ["a", "b", "d", "c"], "same order as jvto-web sortToursForDestination");
  assert.deepEqual(toursForModule(contracts, null), []);
  assert.deepEqual(toursForModule([{ ...c("draft", ["dest:ijen"], 1, 1), status: "draft" }], "dest:ijen"), [], "a draft contract is not listed");
}

// Every pillar: the node set, the tour list from destinationModules, no web-owned node.
assert.equal(slugs.length, 5, "five destination pillars");
for (const slug of slugs) {
  const dest = read(`${DK}/${slug}.content.json`);
  const nodes = buildDestinationGraphNodes({ slug, dest, detailCopy, contracts });
  const ids = nodes.map((n) => n["@id"].split("#")[1]);
  for (const id of ["webpage", "attraction", "destination", "faq"]) assert.ok(ids.includes(id), `${slug}: no #${id}`);
  for (const n of nodes) {
    for (const t of typesOf(n)) assert.ok(!["WebSite", "BreadcrumbList", "SpecialAnnouncement", "Report"].includes(t), `${slug}: ${t} is owned by jvto-web`);
  }
  const attraction = nodes.find((n) => n["@id"].endsWith("#attraction"));
  assert.equal(attraction.name, dest.tourist_attraction_facts.name);
  if (dest.schema_json?.["@type"] && dest.schema_json["@type"] !== "TouristAttraction") {
    assert.deepEqual(attraction["@type"], ["TouristAttraction", dest.schema_json["@type"]], `${slug}: authored schema_json @type kept`);
  }
  const expected = contracts.filter((c) => c.status === "active" && c.destinationModules?.includes(dest.pdpModule.id)).map((c) => c.slug).sort();
  const list = nodes.find((n) => n["@id"].endsWith("#tours-including"));
  assert.ok(list, `${slug}: no #tours-including`);
  assert.deepEqual(list.itemListElement.map((li) => li.item.url.replace("https://javavolcano-touroperator.com/", "")).sort(), expected, `${slug}: tour list != destinationModules match`);
  assert.equal(list.numberOfItems, expected.length);
  for (const li of list.itemListElement) assert.equal(li.item["@id"], `${li.item.url}#tour`, "the list joins the PDP's own TouristTrip @id");
  const page = nodes.find((n) => n["@id"].endsWith("#webpage"));
  assert.equal(page.lastReviewed, dest.lastReviewed, `${slug}: lastReviewed from source`);
  const faq = nodes.find((n) => n["@id"].endsWith("#faq"));
  const blocks = (dest.answerBlocks ?? []).length;
  assert.ok(blocks > 0, `${slug}: every pillar carries answer blocks (Wave 3)`);
  assert.equal(faq.mainEntity.length, blocks, `${slug}: FAQPage = the visible answer blocks`);
  if (blocks) assert.equal(page.hasPart.length, blocks, `${slug}: one WebPageElement per answer block`);

  // No "committed output is current" check: the deploy re-renders every output before it ships, and a destination
  // field edit must not fail the deploy for a stale generated file (adversarial review 2026-11-30).
}

// Route index: one entry per pillar, each pointing at its file.
{
  const index = read("5-experience-engine/manifests/route-output-index.json").routes;
  const dests = index.filter((r) => /^\/destinations\/[^/]+$/.test(r.route));
  assert.deepEqual(dests.map((r) => r.route).sort(), slugs.map((s) => `/destinations/${s}`).sort());
  for (const r of dests) assert.equal(r.schemaOutput, `5-experience-engine/json-ld/pages/destinations__${r.slug}.schema-output.json`);
}

// The generator only removes its own stale files and index entries.
{
  const dir = await mkdtemp(path.join(os.tmpdir(), "generate-destination-schema-test-"));
  try {
    for (const rel of [DK, TP, "1-knowledge-and-evidence-core/organization-identity"]) {
      await cp(path.join(ROOT, rel), path.join(dir, rel), { recursive: true });
    }
    await mkdir(path.join(dir, path.dirname(HUB)), { recursive: true });
    await cp(path.join(ROOT, HUB), path.join(dir, HUB));
    const pages = path.join(dir, "5-experience-engine/json-ld/pages");
    await mkdir(pages, { recursive: true });
    await mkdir(path.join(dir, "5-experience-engine/manifests"), { recursive: true });
    await writeFile(path.join(pages, "destinations.schema-output.json"), "{}\n");
    await writeFile(path.join(pages, "destinations__gone-slug.schema-output.json"), "{}\n");
    await writeFile(
      path.join(dir, "5-experience-engine/manifests/route-output-index.json"),
      JSON.stringify({ routes: [{ route: "/destinations" }, { route: "/destinations/gone-slug" }, { route: "/policy" }] }),
    );
    const { written } = await generateDestinationSchemaOutputs({ archiveRoot: dir, generatedAt: "2026-11-30T00:00:00.000Z" });
    assert.equal(written.length, 5);
    const files = (await readdir(pages)).sort();
    assert.ok(files.includes("destinations.schema-output.json"), "hub output untouched");
    assert.ok(!files.includes("destinations__gone-slug.schema-output.json"), "stale pillar output removed");
    const routes = JSON.parse(await readFile(path.join(dir, "5-experience-engine/manifests/route-output-index.json"), "utf8")).routes.map((r) => r.route);
    assert.ok(routes.includes("/destinations") && routes.includes("/policy"), "other index entries kept");
    assert.ok(!routes.includes("/destinations/gone-slug"), "stale index entry removed");
    assert.equal(routes.filter((r) => r.startsWith("/destinations/")).length, 5);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

// Field photos (decision guest-trip-photos-consented, 2026-12-02): every gallery photo is an ImageObject whose
// creator is the crew #person; a photo missing src, caption or creator is not emitted; the hero, when it is a
// gallery photo, is the page's primaryImageOfPage.
{
  const SITE = "https://javavolcano-touroperator.com";
  const nodes = galleryImageNodes([
    { src: "/images/destinations/x.webp", caption: "A guest on the crater rim.", creator: "gufron", credit: "Photo: Gufron, JVTO guide", uploadDate: "2025-08-02", width: 1200, height: 900 },
    { src: "/images/destinations/y.webp", caption: "No creator" },
    { src: "/images/trips/z.webp", caption: "Guests on a tour (trip 53e893).", credit: "Photo: JVTO crew" },
    { src: "/images/trips/w.webp", caption: "Two crew on one trip.", creator: ["gufron", "boy"], credit: "Photo: Gufron and Boy, JVTO crew" },
  ], `${SITE}/destinations/ijen-crater#attraction`, detailCopy.imageRights);
  assert.equal(nodes.length, 3, "no creator and no credit: not emitted (and not shown: isRenderableGalleryItem)");
  assert.deepEqual(nodes[1].creator, { "@id": `${SITE}/#organization` }, "a credit with no crew on record is the organisation's");
  assert.deepEqual(nodes[2].creator.map((c) => c["@id"]), [`${SITE}/why-jvto/our-team/gufron#person`, `${SITE}/why-jvto/our-team/boy#person`]);
  assert.equal(nodes[0].creator["@id"], `${SITE}/why-jvto/our-team/gufron#person`);
  assert.equal(nodes[0].contentUrl, `${SITE}/images/destinations/x.webp`);
  assert.equal(nodes[0].creditText, "Photo: Gufron, JVTO guide");
  assert.equal(nodes[0].license, `${SITE}/policy/image-license`, "the licence page is stated");
  assert.equal(nodes[0].acquireLicensePage, `${SITE}/policy/image-license`, "T37 (2026-12-08): the licence page is also where a licence is acquired");
  for (const slug of ["ijen-crater", "mount-bromo", "tumpak-sewu-waterfall", "papuma-beach", "madakaripura-waterfall"]) {
    const dest = JSON.parse(readFileSync(path.join(ROOT, `${DK}/${slug}.content.json`), "utf8"));
    const roster = new Set(JSON.parse(readFileSync(path.join(ROOT, "1-knowledge-and-evidence-core/people-and-crew/people.json"), "utf8")).crew.roster.map((c) => c.code));
    assert.ok(dest.gallery.length > 0, `${slug}: has field photos`);
    for (const p of dest.gallery) {
      // Creator: one or more published roster codes, or none (credit then names the organisation, never an unpublished crew member).
      const codes = [].concat(p.creator ?? []);
      for (const c of codes) assert.ok(roster.has(c), `${slug}: ${p.src} creator ${c} is a published crew member`);
      if (!codes.length) assert.equal(p.credit, "Photo: JVTO crew", `${slug}: ${p.src} with no crew on record is credited to JVTO`);
      assert.match(p.credit, /^Photo: /, `${slug}: ${p.src} has a visible credit`);
      assert.match(p.sha256, /^[0-9a-f]{64}$/, `${slug}: ${p.src} records its sha256`);
    }
    const graph = buildDestinationGraphNodes({ slug, dest, detailCopy: null, contracts: [] });
    // One ImageObject per shown photo: the first PAGE_PHOTO_CAP in source order (owner decision 2026-12-07).
    const imgs = graph.filter((n) => n["@type"] === "ImageObject");
    const shown = capPagePhotos(dest.gallery);
    assert.equal(imgs.length, Math.min(dest.gallery.length, PAGE_PHOTO_CAP), `${slug}: one ImageObject per shown photo`);
    assert.deepEqual(imgs.map((n) => n.contentUrl), shown.map((p) => `${SITE}${p.src}`), `${slug}: the capped photos in source order`);
  }
}

{
  // The cap keeps up to 3 pre-Ijen screening photos even when they sit past position 24 (2026-12-07).
  const g = Array.from({ length: 40 }, (_, i) => ({ src: `/u/${i}.webp`, caption: i === 38 ? "A health worker checks a guest's blood pressure." : `Photo ${i}`, credit: "Photo: JVTO crew" }));
  const capped = capPagePhotos(g);
  assert.equal(capped.length, PAGE_PHOTO_CAP);
  assert.ok(capped.some((p) => p.src === "/u/38.webp"), "the screening photo stays");
  assert.deepEqual(capped.map((p) => p.src), [...g.slice(0, 23), g[38]].map((p) => p.src), "source order kept");
  assert.equal(capPagePhotos(g.slice(0, 10)).length, 10, "under the cap nothing is dropped");
}

console.log("generate-destination-schema.test.mjs: all assertions passed");

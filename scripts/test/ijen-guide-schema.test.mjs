import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEvidenceLedger } from "../lib/evidence-ledger.mjs";
import { buildGuideEvidence } from "../lib/build-guide-schema.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const ORIGIN = "https://javavolcano-touroperator.com";

const source = readJson("1-knowledge-and-evidence-core/travel-guide/ijen-health-screening.source.json");
const ledger = await loadEvidenceLedger(root);
const graph = readJson("5-experience-engine/json-ld/pages/travel-guide__ijen-health-screening.schema-output.json").json_ld["@graph"];
const page = graph.find((n) => n["@id"] === `${ORIGIN}/travel-guide/ijen-health-screening#webpage`);

// Every outbound article the guide links to is a citation in its graph (read from the source text, none typed).
{
  const body = source.content.payload.sections.map((section) => section.body_md ?? "").join(" ");
  // antaranews, kompas.id, tempo and the Ministry of Forestry portal joined on 2026-11-26 with the dated incident list
  // and the requirement check moved here from the two consolidated Ijen blog posts.
  const articleHosts = /times\.co\.id|kompas\.com|kompas\.id|detik\.com|kumparan\.com|liputan6\.com|kabarbanyuwangi\.co\.id|bwi24jam\.co\.id|antaranews\.com|tempo\.co|kehutanan\.go\.id/;
  const linked = new Set([...body.matchAll(/https?:\/\/[^\s)"'<>\]|\\]+/g)].map((m) => m[0]).filter((u) => articleHosts.test(u)));
  // The page also cites the hashed documents it talks about (meta.evidenceDocumentSlugs); those are not articles.
  const articles = page.citation.filter((c) => c["@type"] !== "DigitalDocument");
  assert.equal(articles.length, linked.size, "one citation per linked article");
  for (const url of linked) assert.ok(articles.some((c) => c.url === url), `${url} is cited`);
  for (const c of articles) assert.ok(c.publisher?.name, `${c.url} has a publisher`);
  assert.equal(page.citation.length - articles.length, source.meta.evidenceDocumentSlugs.length, "one cited document per declared evidence slug");
}

// Every screening photo the guide links is an ImageObject with the inventory's caption and hash.
{
  const { associatedMedia } = buildGuideEvidence(source, ledger);
  assert.deepEqual(page.associatedMedia.map((m) => m["@id"]), associatedMedia.map((m) => m["@id"]));
  assert.ok(page.associatedMedia.length >= 9, "the nine screening photos and the BBKSDA ticket terms are in the graph");
  for (const m of page.associatedMedia) {
    assert.ok(m.caption, `${m["@id"]} has a caption`);
    // Ledger documents carry the hash as identifier; crew trip photos as MediaObject sha256 (galleryImageNodes).
    assert.match(m.identifier?.value ?? m.sha256 ?? "", /^[0-9a-f]{64}$/, `${m["@id"]} has a hash`);
    assert.match(m.contentUrl, /^https:\/\/javavolcano-touroperator\.com\//);
  }
}

// The page is about the doctor and mentions the two circulars it discusses, by the ids the site defines.
{
  assert.deepEqual(page.about, [{ "@id": `${ORIGIN}/#dr-ahmad-irwandanu` }]);
  assert.deepEqual(page.mentions.map((m) => m["@id"]), [`${ORIGIN}/#term-se35`, `${ORIGIN}/#term-se1658`]);
  assert.equal(page.lastReviewed, source.meta.lastReviewed);
}

console.log("ijen-guide-schema.test.mjs: all assertions passed");

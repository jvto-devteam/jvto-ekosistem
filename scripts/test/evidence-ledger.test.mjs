import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { ALIASES, absoluteUrl, loadEvidenceLedger, mimeOf } from "../lib/evidence-ledger.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const inventory = JSON.parse(
  readFileSync(path.join(root, "1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-assets-inventory.json"), "utf8"),
).assets_inventory;
const ledger = await loadEvidenceLedger(root);

// Every inventory entry is in the ledger once, with an absolute URL, a caption and a 64-hex hash.
{
  assert.equal(ledger.size, inventory.length, "one ledger entry per inventory entry");
  for (const asset of inventory) {
    const e = ledger.get(asset.slug);
    assert.ok(e, `${asset.slug} is in the ledger`);
    assert.ok(e.caption, `${asset.slug} has a caption`);
    assert.match(e.sha256 ?? "", /^[0-9a-f]{64}$/, `${asset.slug} has a 64-hex hash`);
    for (const url of [e.imageUrl, e.documentUrl].filter(Boolean)) assert.match(url, /^https:\/\//, `${asset.slug}: ${url} is absolute`);
  }
}

// An ImageObject's contentUrl is an image file whose MIME type matches its extension; a PDF is never an ImageObject's contentUrl.
{
  for (const asset of inventory) {
    const image = ledger.imageObject(asset.slug);
    if (!image) continue;
    assert.ok(image.encodingFormat.startsWith("image/"), `${asset.slug}: encodingFormat is an image type`);
    assert.equal(image.encodingFormat, mimeOf(image.contentUrl), `${asset.slug}: encodingFormat matches the file extension`);
    assert.ok(!image.contentUrl.endsWith(".pdf"), `${asset.slug}: a PDF is not an image`);
  }
  // The five previews whose file_url is a PDF: image side keeps the image hash, document side carries the PDF's own hash.
  for (const slug of ["nib-1102230032918-preview-webp", "tdup-1102230032918-preview-webp", "hpwki-approval-preview-webp", "sprin-wal-travel-2024-02-12-webp", "print-surat-sehat-preview"]) {
    const image = ledger.imageObject(slug);
    const doc = ledger.digitalDocument(slug);
    assert.ok(image && doc, `${slug}: both the image and the document are stated`);
    assert.notEqual(image.identifier.value, doc.identifier?.value, `${slug}: the image hash and the PDF hash are two different hashes`);
    assert.equal(doc.encodingFormat, "application/pdf");
  }
}

// Renamed slugs resolve to the listed entry, so a citation is never lost.
{
  for (const [from, to] of Object.entries(ALIASES)) {
    assert.ok(ledger.get(to), `alias target ${to} exists`);
    assert.equal(ledger.get(from).slug, to, `${from} resolves to ${to}`);
  }
  assert.equal(ledger.get("a-slug-nobody-listed"), null, "an unknown slug is null, never invented");
}

// URLs: relative paths become absolute on the canonical origin; absolute ones stay as they are.
{
  assert.equal(absoluteUrl("/uploads/x.png"), "https://javavolcano-touroperator.com/uploads/x.png");
  assert.equal(absoluteUrl("https://legacy.javavolcano-touroperator.com/a.png"), "https://legacy.javavolcano-touroperator.com/a.png");
  assert.equal(absoluteUrl(""), undefined);
}

// The doctor's displayed photo and a KTA scan, as the pages use them.
{
  const doctor = ledger.imageObject("ijen-screening-hotel-03");
  assert.equal(doctor["@id"], "https://javavolcano-touroperator.com/#image-ijen-screening-hotel-03");
  assert.match(doctor.caption, /Irwandanu/);
  assert.ok(ledger.imageObject("kta-anjas").identifier.value.length === 64);
}

console.log("evidence-ledger.test.mjs: all assertions passed");

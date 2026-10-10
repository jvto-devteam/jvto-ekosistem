#!/usr/bin/env node
/**
 * person-profile-assets.test.mjs
 *
 * Keeps a person's profile and their asset records from drifting apart, so a
 * photo or document never has to be matched by hand again.
 *
 * Why. A person's evidence (portrait, working photos, licence scans) used to be
 * described in three places at once: the person record, the SSOT and the assets
 * inventory. Each copy could rot independently. The rule now is: the SSOT and the
 * inventory are the ONLY places an asset file is described; a person record
 * holds the asset's slug, and this test proves every slug resolves.
 *
 * Profile pattern (first used for dr. Ahmad Irwandanu, next: Agung Sambuko).
 * A person record in people-and-crew/people.json carries:
 *   alternateNames, namingRule, profileLastReviewed
 *   jobTitle, role, relationship, countsAsCrew
 *   credentials / hasCredential (documents hashed in credentials.json)
 *   knowsAbout, sameAs, image[] {url, caption}, screeningLocations-style facts
 *   evidence.assetSlugs { <group>: [slug, ...] }   <- checked here
 *   openItems [{id, status, item, closesWith}]      <- missing sources, never guessed
 *   claimBoundary
 *
 * What is asserted, for every person that has evidence.assetSlugs:
 *   1. each slug exists in the SSOT AND in the inventory;
 *   2. both records agree on filename, and file_url / preview end with it;
 *   3. the inventory holds a sha256; an asset with is_show:false (kept out of the gallery, file still live) may omit file_url,
 *      a shown one must publish it;
 *   4. every image[].url that points at our site is the file_url of a shown inventory asset;
 *   5. when jvto-web is checked out, the file on disk hashes to the inventory sha256.
 *
 * Run: node scripts/test/person-profile-assets.test.mjs
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const ROOT = process.cwd();
const BASE = "1-knowledge-and-evidence-core/";
const SITE = "https://javavolcano-touroperator.com";
const WEB_PUBLIC = path.join(
  process.env.JVTO_WEB_PATH
    ? path.resolve(ROOT, process.env.JVTO_WEB_PATH)
    : path.resolve(ROOT, "..", "jvto-web"),
  "public",
);

const readJson = async (rel) => JSON.parse(await readFile(path.join(ROOT, rel), "utf8"));

/** slug -> record, for every object in the tree that has a string slug and filename. */
function indexAssets(node, out = new Map()) {
  if (Array.isArray(node)) {
    for (const item of node) indexAssets(item, out);
  } else if (node && typeof node === "object") {
    if (typeof node.slug === "string" && typeof node.filename === "string") out.set(node.slug, node);
    for (const value of Object.values(node)) indexAssets(value, out);
  }
  return out;
}

/** Every object in the tree that carries evidence.assetSlugs, with a label. */
function collectProfiles(node, out = []) {
  if (Array.isArray(node)) {
    for (const item of node) collectProfiles(item, out);
  } else if (node && typeof node === "object") {
    if (node.evidence && typeof node.evidence === "object" && node.evidence.assetSlugs) {
      out.push({ label: node.id ?? node.name ?? "(unnamed)", record: node });
    }
    for (const value of Object.values(node)) collectProfiles(value, out);
  }
  return out;
}

async function sha256Of(filePath) {
  try {
    return createHash("sha256").update(await readFile(filePath)).digest("hex");
  } catch {
    return null;
  }
}

const people = await readJson(`${BASE}people-and-crew/people.json`);
const ssot = indexAssets(await readJson(`${BASE}credentials-and-public-evidence/verify-jvto-ssot.json`));
const inventory = indexAssets(await readJson(`${BASE}credentials-and-public-evidence/verify-jvto-assets-inventory.json`));
const profiles = collectProfiles(people);

{
  const labels = profiles.map((p) => p.label);
  assert.ok(labels.includes("dr-ahmad-irwandanu"), "dr-ahmad-irwandanu must carry evidence.assetSlugs");
}

// Agung Sambuko (Mr. Sam): the profile is narrow on purpose. Every attached asset either names him in the
// document itself, or is attached on the owner's confirmation that he is visible (noted in evidence.notes).
{
  const sam = profiles.find((p) => p.label === "agung-sambuko");
  assert.ok(sam, "agung-sambuko must carry evidence.assetSlugs");
  const g = sam.record.evidence.assetSlugs;
  assert.deepEqual(
    Object.keys(g).sort(),
    ["hpwkiPosition", "inPractice", "portrait", "pressNamingHim", "pressContext", "history", "policeAuthority"].sort(),
    "agung-sambuko: unexpected assetSlugs groups",
  );
  assert.deepEqual(g.inPractice.sort(), ["group-at-jvto-office", "guest-welcome-evening"]);
  assert.ok(g.hpwkiPosition.includes("hpwki-approval"), "agung-sambuko: hpwkiPosition must cite hpwki-approval");
  assert.ok(g.policeAuthority.includes("sprin-polpar"), "agung-sambuko: policeAuthority must cite sprin-polpar");
  assert.ok(g.history.includes("booking-2015-plaque"), "agung-sambuko: history must cite booking-2015-plaque");
  // Position as printed in the annex of Menkumham decree AHU-0001072.AH.01.07.TAHUN 2024 (read 2026-10-10).
  const pos = sam.record.hpwkiPosition;
  assert.equal(pos?.organ, "Pengawas");
  assert.equal(pos?.jabatan, "Anggota");
  assert.equal(pos?.decree, "AHU-0001072.AH.01.07.TAHUN 2024");
  assert.ok(Array.isArray(sam.record.openItems) && sam.record.openItems.length > 0, "agung-sambuko: openItems missing");
  assert.ok(typeof sam.record.claimBoundary === "string" && sam.record.claimBoundary.length > 40, "agung-sambuko: claimBoundary missing");
  assert.ok(sam.record.profileLastReviewed, "agung-sambuko: profileLastReviewed missing");
  // Never describe him as a board officer of HPWKI: the annex lists him in the supervisory organ only.
  assert.doesNotMatch(JSON.stringify(sam.record), /(ketua|chairman|wakil ketua|sekretaris|bendahara)/i, "agung-sambuko: HPWKI officer wording");
}

let hashChecked = 0;
let hashSkipped = 0;

for (const { label, record } of profiles) {
  const groups = record.evidence.assetSlugs;
  assert.ok(groups && typeof groups === "object" && !Array.isArray(groups), `${label}: assetSlugs must be an object of groups`);

  const slugs = Object.values(groups).flat();
  assert.ok(slugs.length > 0, `${label}: assetSlugs must not be empty`);
  assert.equal(new Set(slugs).size, slugs.length, `${label}: a slug is listed twice`);

  for (const slug of slugs) {
    const s = ssot.get(slug);
    const i = inventory.get(slug);
    assert.ok(s, `${label}: slug "${slug}" is missing from verify-jvto-ssot.json`);
    assert.ok(i, `${label}: slug "${slug}" is missing from verify-jvto-assets-inventory.json`);

    assert.equal(s.filename, i.filename, `${label}/${slug}: SSOT and inventory disagree on filename`);
    assert.ok(s.preview.endsWith(`/${s.filename}`), `${label}/${slug}: SSOT preview does not end with its filename`);
    // is_show:false = not in the gallery; the file itself stays live (decision sip-document-redaction-deferred).
    // may publish no file_url on purpose; one that does must point at its own file, never a sibling's.
    if (i.file_url) {
      assert.ok(i.file_url.endsWith(`/${i.filename}`), `${label}/${slug}: inventory file_url does not end with its filename`);
    } else {
      assert.equal(i.is_show, false, `${label}/${slug}: a shown asset must publish a file_url`);
    }
    assert.match(i.sha256 ?? "", /^[0-9a-f]{64}$/i, `${label}/${slug}: inventory sha256 missing or malformed`);

    const onDisk = await sha256Of(path.join(WEB_PUBLIC, i.preview));
    if (onDisk === null) {
      hashSkipped += 1;
    } else {
      assert.equal(onDisk.toLowerCase(), i.sha256.toLowerCase(), `${label}/${slug}: file on disk no longer matches the inventory hash`);
      hashChecked += 1;
    }
  }

  // image[] is public JSON-LD input: each of our own URLs must be a shown inventory asset.
  const byUrl = new Map([...inventory.values()].filter((a) => a.file_url).map((a) => [a.file_url, a]));
  for (const image of record.image ?? []) {
    if (!image.url.startsWith(SITE)) continue;
    const asset = byUrl.get(image.url);
    assert.ok(asset, `${label}: image url is not an inventory file_url: ${image.url}`);
    assert.equal(asset.is_show, true, `${label}: image url points at an asset kept out of the gallery (is_show:false): ${image.url}`);
  }
}

// An inventory evidence block that includes any asset attached to a person must resolve completely.
// (Blocks that hold no person-attached asset are out of scope here.)
{
  const attached = new Set(profiles.flatMap((p) => Object.values(p.record.evidence.assetSlugs).flat()));
  const inventoryRaw = await readJson(`${BASE}credentials-and-public-evidence/verify-jvto-assets-inventory.json`);
  const missing = [];
  let blocks = 0;
  (function walk(node) {
    if (Array.isArray(node)) return node.forEach(walk);
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node.evidence_asset_slugs) && node.evidence_asset_slugs.some((s) => attached.has(s))) {
      blocks += 1;
      for (const slug of node.evidence_asset_slugs) {
        if (!inventory.has(slug) && !ssot.has(slug)) missing.push(`${node.id ?? "(block)"}:${slug}`);
      }
    }
    Object.values(node).forEach(walk);
  })(inventoryRaw);
  assert.ok(blocks > 0, "no inventory evidence block references a person-attached asset");
  assert.deepEqual(missing, [], `inventory evidence blocks reference unknown slugs: ${missing.join(", ")}`);
}

console.log(`person-profile-assets.test.mjs: all assertions passed (${profiles.length} profile(s), hashes checked ${hashChecked}, skipped ${hashSkipped})`);

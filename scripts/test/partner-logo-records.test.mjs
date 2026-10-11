import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const core1 = "1-knowledge-and-evidence-core";

const entities = readJson(`${core1}/organization-identity/external-entities.json`).records;
const platforms = readJson(`${core1}/credentials-and-public-evidence/review-platforms.json`).profiles;

// Every logo the homepage trust strip shows is a record with the same shape: where the file is in
// jvto-web, its alt text, size, a sha256 and an honest provenance note. The image files stay in the web repo.
function assertLogo(label, logo) {
  assert.ok(logo, `${label}: logo record is missing`);
  assert.match(logo.path, /^\/[A-Za-z0-9._\/-]+[.](png|webp|svg|jpg)$/, `${label}: logo.path must be a site path`);
  assert.ok(logo.alt && logo.alt.length > 1, `${label}: logo.alt is missing`);
  assert.match(logo.sha256, /^[0-9a-f]{64}$/, `${label}: logo.sha256 must be 64 hex characters`);
  assert.ok(Number.isInteger(logo.bytes) && logo.bytes > 0, `${label}: logo.bytes must be a positive integer`);
  assert.ok(logo.provenance && logo.provenance.length > 20, `${label}: logo.provenance must say where the file came from`);
}

for (const key of ["hpwki", "isic", "indecon"]) {
  const record = entities.find((entity) => entity.key === key);
  assert.ok(record, `external-entities.json has no record ${key}`);
  assertLogo(key, record.logo);
}
// Only the three platforms the homepage shows. Other profiles (GetYourGuide and similar) are not in the strip.
const SHOWN_PLATFORMS = ["Trustpilot", "Google Maps", "TripAdvisor"];
for (const name of SHOWN_PLATFORMS) {
  const profile = platforms.find((p) => p.platform === name);
  assert.ok(profile, `review-platforms.json has no profile ${name}`);
  assertLogo(name, profile.logo);
}

// Only when the sibling web checkout is present: the hash must match the file it names.
const webRoot = process.env.JVTO_WEB_PATH ?? path.resolve(root, "../jvto-web");
if (existsSync(path.join(webRoot, "public"))) {
  const all = [...entities.filter((e) => e.logo).map((e) => [e.key, e.logo]), ...platforms.filter((p) => p.logo).map((p) => [p.platform, p.logo])];
  for (const [label, logo] of all) {
    const file = path.join(webRoot, "public", logo.path);
    if (!existsSync(file)) continue;
    const bytes = readFileSync(file);
    assert.equal(createHash("sha256").update(bytes).digest("hex"), logo.sha256, `${label}: sha256 differs from ${logo.path} in jvto-web`);
    assert.equal(bytes.length, logo.bytes, `${label}: bytes differ from ${logo.path} in jvto-web`);
  }
}

console.log("partner-logo-records.test.mjs: all assertions passed");

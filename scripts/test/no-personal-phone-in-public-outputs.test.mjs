// Guards against personal phone numbers reaching public surfaces. The only Indonesian mobile
// number a page source or public output may carry is the company line, organization.json
// telephone. Owner decision 2026-11-21: the 11 crew mobile numbers that sat in the
// /why-jvto/our-team crew_grid (served without a token by /api/website/page) are removed.
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const digits = (s) => String(s).replace(/\D/g, "");
const toIntl = (d) => (d.startsWith("0") ? `62${d.slice(1)}` : d);

const org = JSON.parse(readFileSync(path.join(root, "1-knowledge-and-evidence-core/organization-identity/organization.json"), "utf8"));
const COMPANY = toIntl(digits(org.telephone));
assert.ok(COMPANY.startsWith("628"), "organization.json telephone must be an Indonesian mobile number");

// Indonesian mobile numbers, with or without +, spaces or dashes: +62 8xx..., 62 8xx..., 08xx...
// Not preceded by a digit or dot and not followed by a digit, so a tax number such as
// NPWP16 0628... (digits inside a longer identifier) is not read as a phone number. Not preceded by a letter either:
// a hex id such as the trip photo tp-e588a0887534-480 holds "0887534-480", which is no number.
const MOBILE = /(?<![\w.])(?:\+?62|0)[\s-]?8(?:[\s-]?\d){7,11}(?!\d)/g;

function mobilesIn(text) {
  return [...text.matchAll(MOBILE)].map((m) => toIntl(digits(m[0])));
}

{
  // Red case: the checker must catch a crew number and pass the company number.
  assert.deepEqual(mobilesIn('{"phone": "+62 812-3456-7890"}'), ["6281234567890"]);
  assert.deepEqual(mobilesIn(`call ${org.telephone}`), [COMPANY]);
  assert.deepEqual(mobilesIn("NPWP16 0628029381656000"), []);
  assert.deepEqual(mobilesIn('"/images/trips/tp-e588a0887534-480.webp"'), []);
}

function walk(dir, keep, out = []) {
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, keep, out);
    else if (keep(name)) out.push(full);
  }
  return out;
}

const files = [
  ...walk(path.join(root, "1-knowledge-and-evidence-core"), (n) => n.endsWith(".source.json")),
  ...walk(path.join(root, "5-experience-engine/public-website"), (n) => n.endsWith(".json")),
  ...walk(path.join(root, "5-experience-engine/knowledge-feed"), (n) => n.endsWith(".json")),
  path.join(root, "public/llms.txt"),
];

const leaks = [];
for (const file of files) {
  const found = mobilesIn(readFileSync(file, "utf8")).filter((n) => n !== COMPANY);
  if (found.length) leaks.push(`${path.relative(root, file)}: ${found.length} non-company mobile number(s)`);
}
assert.deepEqual(leaks, [], `personal mobile numbers on public surfaces:\n${leaks.join("\n")}`);

console.log(`no-personal-phone-in-public-outputs.test.mjs: all assertions passed (${files.length} files)`);

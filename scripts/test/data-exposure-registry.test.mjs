import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Every stored JSON file in cores 1-4, and every key of the tour contract, destination content and people.json,
// has exactly one declared exposure status (5-experience-engine/contracts/data-exposure-registry.json).
// "Stored but not shown" can no longer be silent: it is either shown, internal (and then guarded against
// leaking), derived from a shown source, or a named to-show backlog entry.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const registry = readJson("5-experience-engine/contracts/data-exposure-registry.json");
const CORES = ["1-knowledge-and-evidence-core", "2-product-and-commercial-core", "3-booking-and-journey-core", "4-operations-core"];

function walk(rel, out = []) {
  for (const name of readdirSync(path.join(root, rel))) {
    const next = `${rel}/${name}`;
    if (statSync(path.join(root, next)).isDirectory()) walk(next, out);
    else if (name.endsWith(".json")) out.push(next);
  }
  return out;
}
const allFiles = CORES.flatMap((c) => walk(c));
const rules = registry.files.map((r) => ({ ...r, re: new RegExp(r.pattern) }));

function checkEntry(label, e) {
  assert.ok(registry.statuses.includes(e.status), `${label}: unknown status ${e.status}`);
  if (e.status === "shown") assert.ok(e.proof, `${label}: shown needs a proof (which renderer or builder reads it)`);
  if (e.status === "internal") assert.ok(e.reason, `${label}: internal needs a reason`);
  if (e.status === "derived-of") assert.ok(e.of, `${label}: derived-of needs its source`);
  if (e.status === "to-show") assert.ok(e.slot, `${label}: to-show needs a slot (wave in state/goals.json)`);
}

// 1. File level: every file matched, every rule used, every entry well formed.
const used = new Set();
const statusOf = new Map();
for (const f of allFiles) {
  const rule = rules.find((r) => r.re.test(f));
  assert.ok(rule, `${f} has no exposure status: add it to data-exposure-registry.json (shown / internal / derived-of / to-show)`);
  used.add(rule.pattern);
  statusOf.set(f, rule);
}
for (const r of rules) {
  checkEntry(`file rule ${r.pattern}`, r);
  assert.ok(used.has(r.pattern), `file rule ${r.pattern} matches no file (stale: delete it or fix the pattern)`);
}

// 2. Field level: every key present in any record of the family is classified, and no classified key is stale.
function keysOfFamily(glob, pick) {
  const re = new RegExp(glob);
  const keys = new Set();
  for (const f of allFiles.filter((x) => re.test(x))) for (const k of pick(readJson(f))) keys.add(k);
  return keys;
}
function compareKeys(label, present, declared) {
  for (const k of present) assert.ok(k in declared, `${label}: key "${k}" is stored but has no exposure status`);
  for (const k of Object.keys(declared)) assert.ok(present.has(k), `${label}: key "${k}" is classified but no longer stored (stale)`);
  for (const [k, e] of Object.entries(declared)) checkEntry(`${label}.${k}`, e);
}
compareKeys("tour-contract", keysOfFamily(registry.fields["tour-contract"].glob, Object.keys), registry.fields["tour-contract"].keys);
compareKeys("destination-content", keysOfFamily(registry.fields["destination-content"].glob, Object.keys), registry.fields["destination-content"].keys);
{
  const people = readJson("1-knowledge-and-evidence-core/people-and-crew/people.json");
  const g = registry.fields.people.groups;
  compareKeys("people.top", new Set(Object.keys(people)), g.top);
  compareKeys("people.leadership", new Set(people.leadership.flatMap((p) => Object.keys(p))), g.leadership);
  compareKeys("people.medicalPartner", new Set(Object.keys(people.medicalPartner)), g.medicalPartner);
  compareKeys("people.crewRoster", new Set(people.crew.roster.flatMap((p) => Object.keys(p))), g.crewRoster);
  compareKeys("people.crew", new Set(Object.keys(people.crew)), g.crew);
}

// 2b. Every to-show slot names a wave that state/goals.json describes.
{
  const goals = readFileSync(path.join(root, "state/goals.json"), "utf8");
  const slots = new Set();
  for (const r of registry.files) if (r.slot) slots.add(r.slot);
  for (const g of [registry.fields["tour-contract"].keys, registry.fields["destination-content"].keys, ...Object.values(registry.fields.people.groups)]) for (const e of Object.values(g)) if (e.slot) slots.add(e.slot);
  for (const slot of slots) assert.ok(goals.includes(slot), `slot ${slot} is not described in state/goals.json (data-exposure-to-show)`);
}

// 3. Leak guard: a string that exists ONLY in internal files must not appear in any public output.
function leaves(value, out = new Set()) {
  if (typeof value === "string") {
    if (value.length >= 12) out.add(value);
  } else if (Array.isArray(value)) {
    for (const v of value) leaves(v, out);
  } else if (value && typeof value === "object") {
    for (const v of Object.values(value)) leaves(v, out);
  }
  return out;
}
// Money, personal data and owner drafts are secrets; process/channel/metric files are internal but not secret,
// and a URL or repo path in them is not a leak.
const GUARDED_REASONS = new Set(["money", "personal", "owner-draft"]);
const isLink = (s) => s.startsWith("http") || (!s.includes(" ") && s.includes("/"));
const publicSafe = new Set();
const internalOnly = new Map();
for (const f of allFiles) {
  const rule = statusOf.get(f);
  const target = rule.status === "internal" ? new Set() : publicSafe;
  const l = leaves(readJson(f));
  for (const s of l) target.add(s);
  if (rule.status === "internal" && GUARDED_REASONS.has(rule.reason)) for (const s of l) if (!isLink(s)) internalOnly.set(s, f);
}
// personal keys inside shown files (people.json doNotPublish) are internal too
{
  const people = readJson("1-knowledge-and-evidence-core/people-and-crew/people.json");
  for (const p of people.leadership) for (const s of leaves(p.doNotPublish ?? {})) internalOnly.set(s, "people.json doNotPublish");
}
for (const s of publicSafe) internalOnly.delete(s);

const publicLeaves = new Set();
for (const dir of ["public-website", "json-ld", "knowledge-feed"]) {
  for (const f of walk(`5-experience-engine/${dir}`)) for (const s of leaves(readJson(f))) publicLeaves.add(s);
}
const llms = existsSync(path.join(root, "public/llms.txt")) ? readFileSync(path.join(root, "public/llms.txt"), "utf8").split("\n") : [];
for (const line of llms) if (line.length >= 12) publicLeaves.add(line.trim());

const leaked = [];
for (const [s, file] of internalOnly) if (publicLeaves.has(s)) leaked.push(`${file}: "${s.slice(0, 80)}"`);
assert.deepEqual(leaked, [], `internal-only strings reached public output:\n${leaked.slice(0, 10).join("\n")}`);

// 4. The to-show backlog reached zero on 2026-11-19 (brief v1.3 session B) and stays there: a new file or key is
//    given a reader (shown), a source it copies (derived-of) or a reason it must stay inside (internal) when it is added.
{
  const open = [...statusOf].filter(([, r]) => r.status === "to-show").map(([f]) => f);
  for (const [label, keys] of [["tour-contract", registry.fields["tour-contract"].keys], ["destination-content", registry.fields["destination-content"].keys], ...Object.entries(registry.fields.people.groups).map(([g, k]) => [`people.${g}`, k])]) {
    for (const [k, e] of Object.entries(keys)) if (e.status === "to-show") open.push(`${label}.${k}`);
  }
  assert.deepEqual(open, [], `stored, public by nature, and still not displayed: ${open.join(", ")}`);
}

const tally = {};
for (const r of statusOf.values()) tally[r.status] = (tally[r.status] || 0) + 1;
console.log(`data-exposure-registry: ${allFiles.length} files`, tally, `internal-only strings guarded: ${internalOnly.size}`);
console.log("data-exposure-registry.test.mjs: all assertions passed");

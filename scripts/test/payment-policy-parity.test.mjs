import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

// One payment rule, stated the same everywhere (EXECUTION_PLAN P0-03, owner 2026-12-07).
// The deposit percent lives as data in every product contract (booking_terms.standard_deposit_value);
// prose on the policy page, the hubs, FAQs and narrative claims repeats it. The cancellation rule is
// "48 hours or more before Day 1 converts to Lifetime Package Credit". This test fails when one copy
// drifts: a contract with another deposit value, a sentence with another deposit percent, a
// cancellation or credit sentence with another hour figure, or a retired credit name.

const CORES = ["1-knowledge-and-evidence-core", "2-product-and-commercial-core"];
const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".json")) files.push(full);
  }
};
for (const core of CORES) walk(path.join(root, core));
assert.ok(files.length >= 100, `expected the core JSON files, found ${files.length}: the guard would pass vacuously`);

/** Every [keyPath, value] pair in a JSON document. */
function* leaves(node, keyPath = []) {
  if (Array.isArray(node)) for (const [i, v] of node.entries()) yield* leaves(v, [...keyPath, i]);
  else if (node && typeof node === "object") for (const [k, v] of Object.entries(node)) yield* leaves(v, [...keyPath, k]);
  else yield [keyPath, node];
}

// Matchers are pure functions so the fixtures below prove what they catch.
const DEPOSIT_RE = [/(\d+)\s?%\s?deposit/gi, /deposit\W{0,4}(?:of|is)?\W{0,4}(\d+)\s?%/gi, /deposit \*\*?:?\s?(\d+)\s?%/gi];
const HOURS_RE = /([^.\n]{0,60}?)\b(\d+)\s?(?:-hour|h\b|hours?\b)([^.\n]{0,60})/gi;
const RETIRED_CREDIT_RE = /(?<!Package )\bTravel Credit\b/i;

function depositPercents(text) {
  const out = [];
  for (const re of DEPOSIT_RE) for (const m of text.matchAll(re)) out.push(Number(m[1]));
  return out;
}
function cancellationHours(text) {
  const out = [];
  for (const m of text.matchAll(HOURS_RE)) {
    const around = `${m[1]} ${m[3]}`;
    if (/cancel|credit|refund|forfeit/i.test(around)) out.push(Number(m[2]));
  }
  return out;
}

// ---- fixtures: real production sentences, and the drift each matcher must catch
{
  assert.deepEqual(depositPercents("Pay 20% deposit via secure JVTO checkout to confirm the booking."), [20]);
  assert.deepEqual(depositPercents("- **Standard deposit**: 20% of total booking value"), [20]);
  assert.deepEqual(depositPercents("The standard deposit is 20% of the total booking value"), [20]);
  assert.deepEqual(depositPercents("Bayar deposit 20% melalui checkout JVTO yang aman"), [20]);
  assert.deepEqual(depositPercents("A 30% deposit secures the date"), [30], "a drifted percent must be seen");
  assert.deepEqual(depositPercents("All attractions on the itinerary — no surprise gate payments."), []);
}
{
  assert.deepEqual(cancellationHours("Cancellations made ≥48 hours before Day 1 receive 100% Lifetime Package Credit"), [48]);
  assert.deepEqual(cancellationHours("Cancel less than 48 hours before Day 1: the booking is forfeited"), [48]);
  assert.deepEqual(cancellationHours("Cancel 72 hours before Day 1 for a full refund"), [72], "a drifted cutoff must be seen");
  assert.deepEqual(cancellationHours("The transfer takes about 4 hours to Bromo."), [], "travel times are not policy");
}
{
  assert.ok(RETIRED_CREDIT_RE.test("you receive Lifetime Travel Credit"));
  assert.ok(RETIRED_CREDIT_RE.test("Travel Credit never expires"));
  assert.ok(!RETIRED_CREDIT_RE.test("you receive Lifetime Package Credit"));
}

// ---- the corpus
const contractValues = new Map();
const problems = [];
let depositMentions = 0;
let hourMentions = 0;
for (const file of files) {
  const rel = path.relative(root, file);
  const doc = JSON.parse(readFileSync(file, "utf8"));
  for (const [keyPath, value] of leaves(doc)) {
    const at = `${rel} ${keyPath.join(".")}`;
    if (keyPath.at(-1) === "standard_deposit_value") contractValues.set(at, value);
    if (typeof value !== "string") continue;
    for (const p of depositPercents(value)) {
      depositMentions++;
      if (p !== 20) problems.push(`${at}: deposit ${p}% (policy is 20%)`);
    }
    for (const h of cancellationHours(value)) {
      hourMentions++;
      if (h !== 48) problems.push(`${at}: cancellation/credit cutoff ${h}h (policy is 48h)`);
    }
    if (RETIRED_CREDIT_RE.test(value)) problems.push(`${at}: retired credit name (use "Lifetime Package Credit")`);
  }
}

const contracts = files.filter((f) => f.endsWith(".product-contract.json")).length;
assert.ok(contracts >= 17, `expected 17 product contracts, found ${contracts}`);
assert.equal(contractValues.size, contracts, "every product contract states booking_terms.standard_deposit_value");
for (const [at, v] of contractValues) if (v !== 20) problems.push(`${at}: standard_deposit_value ${v} (policy is 20)`);

assert.ok(depositMentions >= 10, `expected the deposit sentences, found ${depositMentions}: matcher broke`);
assert.ok(hourMentions >= 20, `expected the 48h sentences, found ${hourMentions}: matcher broke`);

const policy = readFileSync(path.join(root, "1-knowledge-and-evidence-core/policies/booking-payment-cancellation.source.json"), "utf8");
for (const needle of ["20% deposit", "48h", "Lifetime Package Credit"]) {
  assert.ok(policy.includes(needle), `policy page no longer states "${needle}"`);
}

assert.deepEqual(problems, [], `payment policy drift:\n  ${problems.join("\n  ")}`);

console.log(
  `payment-policy-parity.test.mjs: all assertions passed (${contracts} contracts, ${depositMentions} deposit and ${hourMentions} cutoff mentions)`,
);

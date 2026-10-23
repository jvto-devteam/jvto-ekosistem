import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Prints how much stored data is shown, internal, derived or still to be shown (data-exposure-registry.json).
// The to-show list is the work left; it should only shrink.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const reg = JSON.parse(readFileSync(path.join(root, "5-experience-engine/contracts/data-exposure-registry.json"), "utf8"));
const CORES = ["1-knowledge-and-evidence-core", "2-product-and-commercial-core", "3-booking-and-journey-core", "4-operations-core"];
const walk = (rel, out = []) => {
  for (const n of readdirSync(path.join(root, rel))) {
    const next = `${rel}/${n}`;
    if (statSync(path.join(root, next)).isDirectory()) walk(next, out);
    else if (n.endsWith(".json")) out.push(next);
  }
  return out;
};
const rules = reg.files.map((r) => ({ ...r, re: new RegExp(r.pattern) }));
const tally = {};
const open = {};
for (const f of CORES.flatMap((c) => walk(c))) {
  const r = rules.find((x) => x.re.test(f));
  tally[r.status] = (tally[r.status] || 0) + 1;
  if (r.status === "to-show") (open[r.slot] ||= []).push(`${f}  (${r.note})`);
}
console.log("files:", tally);
const fieldTally = {};
const add = (label, group) => {
  for (const [k, e] of Object.entries(group)) {
    fieldTally[e.status] = (fieldTally[e.status] || 0) + 1;
    if (e.status === "to-show") (open[e.slot] ||= []).push(`${label}.${k}  (${e.note})`);
  }
};
add("tour-contract", reg.fields["tour-contract"].keys);
add("destination-content", reg.fields["destination-content"].keys);
for (const [g, keys] of Object.entries(reg.fields.people.groups)) add(`people.${g}`, keys);
console.log("fields:", fieldTally);
for (const [slot, items] of Object.entries(open).sort()) {
  console.log(`\n[${slot}] ${items.length}`);
  for (const i of items) console.log("  -", i);
}

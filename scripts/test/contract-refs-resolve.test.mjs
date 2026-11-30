import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Every repo-path pointer in a tour product contract (a key ending in `_ref` or `Ref` whose value is a .json
// path) names a file that exists. Found 2026-11-30: cancellation_policy.public_policy_ref pointed at
// policies/booking-payment-cancellation.json in 17/17 contracts, a file that was renamed to .source.json.

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TP = "2-product-and-commercial-core/tour-products";

function collectRefs(node, key, out) {
  if (node && typeof node === "object") {
    for (const [k, v] of Object.entries(node)) collectRefs(v, k, out);
  } else if (typeof node === "string" && /(_ref|Ref)$/.test(key ?? "") && /\.json$/.test(node)) {
    out.push({ key, value: node });
  }
  return out;
}

// Scenario 1: the walker finds nested refs and ignores other strings.
{
  const refs = collectRefs({ a: { public_policy_ref: "x/y.json", note: "z.json" }, closuresRef: "c.json", url: "https://e/x.json" }, null, []);
  assert.deepEqual(refs.map((r) => r.key).sort(), ["closuresRef", "public_policy_ref"]);
}

// Scenario 2: every ref in every contract resolves.
{
  const missing = [];
  let total = 0;
  for (const name of readdirSync(path.join(root, TP)).filter((n) => n.endsWith(".product-contract.json"))) {
    const contract = JSON.parse(readFileSync(path.join(root, TP, name), "utf8"));
    for (const ref of collectRefs(contract, null, [])) {
      total++;
      if (!existsSync(path.join(root, ref.value))) missing.push(`${name}: ${ref.key} -> ${ref.value}`);
    }
  }
  assert.ok(total > 0, "no refs found: the walker or the contract shape changed");
  assert.deepEqual(missing, [], `contract refs pointing at missing files:\n${missing.join("\n")}`);
}

console.log("contract-refs-resolve.test.mjs: all assertions passed");

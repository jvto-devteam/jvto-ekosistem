import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { requireSha256 } from "../lib/sha256.mjs";

const REAL = "6bd7b0cd3f9c2c1a7e6d6b1d4a8f0e5b9c3a2d1e0f4b7a6c5d8e9f0a1b2c3d4e";

// A well-formed hash comes back lowercase.
{
  assert.equal(requireSha256(REAL.toUpperCase(), "x"), REAL);
}

// Empty, missing or malformed hashes throw and name the owner of the bad value.
{
  for (const bad of [undefined, null, "", "undefined", "abc", `${REAL}0`, REAL.slice(1)]) {
    assert.throws(() => requireSha256(bad, "asset sprin-polpar"), /sprin-polpar/, `rejects ${String(bad)}`);
  }
}

// The renderers use the guard instead of printing whatever String() gives.
{
  const llms = readFileSync(new URL("../render-llms-txt.mjs", import.meta.url), "utf8");
  assert.ok(llms.includes("requireSha256("), "render-llms-txt.mjs must call requireSha256");
  assert.ok(!llms.includes("String(asset.sha256)"), "assetRef must not stringify a possibly empty hash");
  const ledger = readFileSync(new URL("../lib/evidence-ledger.mjs", import.meta.url), "utf8");
  assert.ok(ledger.includes("requireSha256("), "evidence-ledger.mjs must call requireSha256");
}

// verify-evidence-hashes fails on an inventory entry without a hash and on unresolved assets.
{
  const verify = readFileSync(new URL("../verify-evidence-hashes.mjs", import.meta.url), "utf8");
  assert.ok(!/if \(!asset\.sha256\) continue;\s*\n\s*const relative/.test(verify), "inventory loop must not skip a hashless asset");
  assert.ok(verify.includes("assetMissing > 0"), "unresolved inventory assets must fail the run");
}

console.log("sha256-guard.test.mjs: all assertions passed");

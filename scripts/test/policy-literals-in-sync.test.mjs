import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel) => readFileSync(path.join(root, rel), "utf8");

// The Content-Signal policy is stated three times: the owner's value in state/goals.json, the
// llms.txt renderer, and the HTTP header server.mjs sends on every response. A checker once froze
// ai-train=no for eight days after the owner changed it; the copies must not part ways again.
{
  const policy = JSON.parse(read("state/goals.json")).policies.contentSignal;
  assert.ok(policy, "state/goals.json policies.contentSignal is missing");
  for (const file of ["scripts/render-llms-txt.mjs", "server.mjs"]) {
    const match = /const CONTENT_SIGNAL = "([^"]+)"/.exec(read(file));
    assert.ok(match, `${file}: CONTENT_SIGNAL constant not found`);
    assert.equal(match[1], policy, `${file} CONTENT_SIGNAL differs from state/goals.json policies.contentSignal`);
  }
}

// llms.txt is read by crawlers that do not resolve {TOKENS}; the resolver lives only in jvto-web.
// A raw {GOOGLE_RATING} in the published file would be shown as-is.
{
  const leaked = read("public/llms.txt").match(/\{[A-Z][A-Z_]{3,}\}/g) ?? [];
  assert.deepEqual(leaked, [], `public/llms.txt contains unresolved tokens: ${leaked.join(", ")}`);
}

// A source directory the renderer reads but the fast deploy does not copy publishes nothing: the
// rendered page changes in CI and never reaches the VPS. Each SOURCE_DIRS entry must appear in the
// fast-deploy classifier and as an rsync source in deploy-vps.yml.
{
  const block = /const SOURCE_DIRS = \[([\s\S]*?)\];/.exec(read("scripts/render-web-content-sources.mjs"));
  assert.ok(block, "SOURCE_DIRS not found in render-web-content-sources.mjs");
  const dirs = [...block[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(dirs.length >= 11, `expected at least 11 source dirs, found ${dirs.length}`);
  const workflow = read(".github/workflows/deploy-vps.yml");
  const lines = workflow.split(String.fromCharCode(10)).map((line) => line.trim());
  const CONTINUATION = String.fromCharCode(92);
  for (const dir of dirs) {
    assert.ok(workflow.includes(`${dir}/*.source.json`), `deploy-vps.yml classifier does not allow ${dir}/*.source.json`);
    assert.ok(lines.some((line) => line === `${dir}/ ${CONTINUATION}`), `deploy-vps.yml fast deploy never rsyncs ${dir}/`);
  }
}

// Decision vehicle-capacity-ladder (2026-10-06, final): 1-3 guests travel in an MPV. Pricing sells
// tiers from 1 pax, so "2-3 guests" in public text and rules left a solo guest without a vehicle.
{
  const { readdirSync } = await import("node:fs");
  const SKIP = new Set(["node_modules", "archive", "5-experience-engine", ".git", "state", "docs", "tina", "public"]);
  const retired = ["2–3 guests", "2-3 guests", "2–3 pax", "2-3 pax"];
  const hits = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (SKIP.has(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith(".json")) {
        const text = readFileSync(full, "utf8");
        if (retired.some((phrase) => text.includes(phrase))) hits.push(path.relative(root, full));
      }
    }
  };
  walk(root);
  assert.deepEqual(hits, [], `retired MPV range "2-3 guests" (decision vehicle-capacity-ladder says 1-3): ${hits.join(", ")}`);
}

console.log("policy-literals-in-sync.test.mjs: all assertions passed");

#!/usr/bin/env node
/**
 * verify-jvto: one command for the cross-repo gates that already exist.
 *
 *   npm run verify:jvto              offline: file-only gates in both repos, no network
 *   npm run verify:jvto -- --live    adds the live-site checks (run after a deploy)
 *
 * jvto-web is found through JVTO_WEB_PATH, else the sibling ../jvto-web (CI checks it out into the workspace).
 * Every step runs even after a failure so one run lists everything that is red; the exit code is 1 if any failed.
 * Nothing here re-implements a check: a step is an existing npm script, so a gate improved in its own repo is
 * improved here too.
 */
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const EKO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const webRoot = () => path.resolve(process.env.JVTO_WEB_PATH ?? path.join(EKO_ROOT, "..", "jvto-web"));

export const STEPS = [
  { repo: "eko", script: "test:schema", live: false },
  { repo: "eko", script: "test:review-schema", live: false },
  { repo: "eko", script: "validate:schema", live: false },
  { repo: "eko", script: "check:schema-parity", live: false },
  { repo: "eko", script: "check:single-home", live: false },
  { repo: "eko", script: "reconcile:facts", live: false },
  { repo: "eko", script: "verify:evidence-hashes", live: false },
  { repo: "web", script: "validate:jsonld-schema", live: false },
  { repo: "web", script: "validate:public-routes", live: false },
  { repo: "web", script: "validate:geo", live: false },
  { repo: "web", script: "check:fact-drift", live: false },
  { repo: "web", script: "test:global-entities", live: false },
  { repo: "web", script: "test:evidence-graph", live: false },
  { repo: "web", script: "test:crew-graph", live: false },
  { repo: "web", script: "test:checkout-pricing", live: false },
  { repo: "eko", script: "verify:live-parity", live: true },
  { repo: "eko", script: "check:live-jsonld", live: true },
];

function run(step) {
  const cwd = step.repo === "eko" ? EKO_ROOT : webRoot();
  const env = { ...process.env, JVTO_WEB_PATH: webRoot() };
  const started = Date.now();
  const result = spawnSync("npm", ["run", step.script], { cwd, env, shell: true, encoding: "utf8" });
  return { ...step, ok: result.status === 0, seconds: Math.round((Date.now() - started) / 1000), output: `${result.stdout ?? ""}${result.stderr ?? ""}` };
}

function main() {
  const live = process.argv.includes("--live");
  if (!existsSync(path.join(webRoot(), "package.json"))) {
    console.error(`verify-jvto: jvto-web not found at ${webRoot()}. Set JVTO_WEB_PATH to the checkout.`);
    process.exit(1);
  }
  const failed = [];
  for (const step of STEPS.filter((s) => live || !s.live)) {
    const result = run(step);
    console.log(`${result.ok ? "ok  " : "FAIL"} ${step.repo}:${step.script} (${result.seconds}s)`);
    if (!result.ok) {
      failed.push(result);
      console.log(result.output.split("\n").slice(-15).join("\n"));
    }
  }
  console.log(failed.length ? `\nverify-jvto: ${failed.length} step(s) failed` : "\nverify-jvto: all steps passed");
  process.exit(failed.length ? 1 : 0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();

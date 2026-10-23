import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { STEPS } from "../verify-jvto.mjs";

const ekoScripts = JSON.parse(readFileSync(new URL("../../package.json", import.meta.url), "utf8")).scripts;
const webPackage = path.join(process.env.JVTO_WEB_PATH ?? new URL("../../../jvto-web", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "package.json");
// The deploy workflow runs this chain without a jvto-web checkout; the web half is checked wherever one exists (local, verify:jvto).
const webScripts = existsSync(webPackage) ? JSON.parse(readFileSync(webPackage, "utf8")).scripts : null;
if (!webScripts) console.log("verify-jvto.test.mjs: jvto-web not found, web steps not checked");

// Every step is a script that exists in the repo it names, so a rename cannot leave the gate silently shorter.
{
  for (const step of STEPS) {
    const scripts = step.repo === "eko" ? ekoScripts : webScripts;
    if (!scripts) continue;
    assert.ok(scripts[step.script], `${step.repo}:${step.script} exists in package.json`);
  }
}

// The offline set covers both repos, and only the parity check needs the live site.
{
  const offline = STEPS.filter((s) => !s.live);
  assert.ok(offline.some((s) => s.repo === "eko") && offline.some((s) => s.repo === "web"), "offline set spans both repos");
  assert.deepEqual(STEPS.filter((s) => s.live).map((s) => s.script), ["verify:live-parity", "check:live-jsonld"]);
}

console.log("verify-jvto.test.mjs: all assertions passed");

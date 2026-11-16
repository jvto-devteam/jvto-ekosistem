#!/usr/bin/env node
/**
 * Proves the render pipeline is deterministic: render twice, compare bytes.
 *
 * A renderer that reads the clock writes a different file every run, which turns
 * every scheduled sync into a ~390-file commit and makes real drift invisible.
 * `scripts/lib/generated-at.mjs` removed the clock; this check stops it coming back.
 *
 * Writes nothing of its own: it runs the real generators and compares
 * `5-experience-engine/` plus `public/llms.txt` before and after.
 *
 * Usage: node scripts/check-render-determinism.mjs [--verbose]
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const VERBOSE = process.argv.includes("--verbose");
const OUTPUT_ROOTS = ["5-experience-engine"];
const OUTPUT_FILES = ["public/llms.txt"];

/** Mirrors `npm run render:web-content && npm run render:llms`, one generator per step. */
const RENDER_STEPS = [
  "scripts/render-web-content-sources.mjs",
  "scripts/generate-review-schema.mjs",
  "scripts/generate-tour-spine-faq.mjs",
  "scripts/render-llms-txt.mjs",
];

function listFiles() {
  const files = [];
  const walk = (relative) => {
    for (const entry of readdirSync(path.join(ROOT, relative), { withFileTypes: true })) {
      const child = path.posix.join(relative, entry.name);
      if (entry.isDirectory()) walk(child);
      else if (entry.isFile()) files.push(child);
    }
  };
  for (const root of OUTPUT_ROOTS) {
    try {
      walk(root);
    } catch {
      // A checkout without rendered output yet is empty, not broken.
    }
  }
  for (const file of OUTPUT_FILES) {
    try {
      statSync(path.join(ROOT, file));
      files.push(file);
    } catch {
      // llms.txt may not exist before the first render.
    }
  }
  return files.sort();
}

/** Path -> sha256 map, so a failure names the files that moved. */
function snapshot() {
  const map = new Map();
  for (const file of listFiles()) {
    map.set(file, createHash("sha256").update(readFileSync(path.join(ROOT, file))).digest("hex"));
  }
  return map;
}

function digest(map) {
  const hash = createHash("sha256");
  for (const [file, value] of map) hash.update(`${file}\0${value}\n`);
  return hash.digest("hex");
}

function render() {
  for (const step of RENDER_STEPS) {
    if (VERBOSE) console.error(`[determinism] running ${step}`);
    execFileSync(process.execPath, [step], { cwd: ROOT, stdio: VERBOSE ? "inherit" : "ignore" });
  }
}

render();
const first = snapshot();
render();
const second = snapshot();

const changed = [];
for (const file of new Set([...first.keys(), ...second.keys()])) {
  if (first.get(file) !== second.get(file)) changed.push(file);
}

const deterministic = changed.length === 0;
console.log(
  JSON.stringify(
    {
      deterministic,
      files: second.size,
      first: digest(first).slice(0, 16),
      second: digest(second).slice(0, 16),
      changed: changed.slice(0, 20),
      changedCount: changed.length,
    },
    null,
    2,
  ),
);

if (!deterministic) {
  console.error(
    `\nFAIL: ${changed.length} output file(s) changed between two identical renders.\n` +
      "A renderer is still reading the clock or an unstable ordering; see scripts/lib/generated-at.mjs.",
  );
  process.exitCode = 1;
}

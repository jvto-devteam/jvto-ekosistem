/**
 * One deterministic "generated at" value for every renderer in this repo.
 *
 * Why this exists: each generator used to stamp `new Date().toISOString()` into
 * every output file. A daily sync (Google reviews, evidence hashes) therefore
 * rewrote ~390 committed files even when only a handful of facts changed — the
 * 2026-11-16 sync commit changed 395 files of which 338 differed only in this
 * field. Review noise like that hides real drift.
 *
 * The stamp is now a fingerprint of the sources instead of the clock:
 *   1. `JVTO_GENERATED_AT` when set — CI and tests pin it explicitly;
 *   2. the commit date of the newest change under the four source cores;
 *   3. the newest file mtime under those cores (a checkout without git);
 *   4. the Unix epoch, so the value is never `undefined`.
 *
 * Re-running a renderer without touching a source therefore produces a
 * byte-identical file, and `scripts/check-render-determinism.mjs` proves it.
 */
import { execFileSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import path from "node:path";

/** The four cores that hold editable truth; core 5 is output, never input. */
export const SOURCE_ROOTS = [
  "1-knowledge-and-evidence-core",
  "2-product-and-commercial-core",
  "3-booking-and-journey-core",
  "4-operations-core",
];

/** Used when a checkout carries neither git metadata nor readable sources. */
export const EPOCH = "1970-01-01T00:00:00.000Z";

const SKIP_DIRS = new Set([".git", "node_modules"]);

/** Parses any date-like string to a canonical ISO instant, or null when invalid. */
function toIso(value) {
  const text = String(value ?? "").trim();
  if (!text) return null;
  const millis = Date.parse(text);
  return Number.isNaN(millis) ? null : new Date(millis).toISOString();
}

/** Newest commit date touching the source cores, or null outside a git checkout. */
function fromGit(root) {
  try {
    const out = execFileSync(
      "git",
      ["-C", root, "log", "-1", "--format=%cI", "--", ...SOURCE_ROOTS],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 10000 },
    );
    return toIso(out);
  } catch {
    return null;
  }
}

/** Newest mtime under the source cores, or null when none of them exist. */
function fromMtime(root) {
  let newest = 0;
  const walk = (relative) => {
    let entries;
    try {
      entries = readdirSync(path.join(root, relative), { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (SKIP_DIRS.has(entry.name)) continue;
      const child = path.join(relative, entry.name);
      if (entry.isDirectory()) {
        walk(child);
        continue;
      }
      try {
        const { mtimeMs } = statSync(path.join(root, child));
        if (mtimeMs > newest) newest = mtimeMs;
      } catch {
        // A file that vanished mid-walk cannot be the newest source; ignore it.
      }
    }
  };
  for (const sourceRoot of SOURCE_ROOTS) walk(sourceRoot);
  return newest > 0 ? new Date(newest).toISOString() : null;
}

/**
 * Resolves the stamp for `root`, preferring an explicit pin, then git, then mtimes.
 * @param {string} [root] repository root the generators write into
 * @param {Record<string, string | undefined>} [env] environment to read the pin from
 * @returns {string} ISO-8601 instant
 */
export function resolveGeneratedAt(root = process.cwd(), env = process.env) {
  const pinned = env.JVTO_GENERATED_AT;
  if (pinned !== undefined && String(pinned).trim() !== "") {
    const iso = toIso(pinned);
    if (!iso) throw new Error(`JVTO_GENERATED_AT is not a valid date: ${pinned}`);
    return iso;
  }
  return fromGit(root) ?? fromMtime(root) ?? EPOCH;
}
